import {
  Form,
  Input,
  Select,
  Upload,
  FormProps,
  message,
  InputNumber,
} from "antd";
import type {
  Product,
  Option,
  FormError,
  Specification,
  ProductVariantForm,
  VariantOption,
  Attribute,
} from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { useNavigate } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { ActiveStatus } from "../../enums/activeStatus";
import { getOptionFromEnum } from "../../util";
import { ProductType } from "../../enums/productType";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
import { maxProductImages } from "../../constants";
import { DeliveryCondition } from "../../types/models/deliveryCondition";
import DeliveryConditionManager from "./DeliveryConditionManager";
import SpecificationManager from "./SpecificationManager";
import VariantManager from "./VariantManager";
import VariantOptionBuilder from "./VariantOptionBuilder";
import { ProductVariant as ProductVariantEnum } from '../../enums/productVariant';

interface VariantOptionInput {
  key: ProductVariantEnum;
  values: string[];
}

type UploadData = Omit<Product, "images"> & {
  images: UploadChangeParam<UploadFile>;
  variantOptions: VariantOptionInput[]
};

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [form] = Form.useForm<UploadData>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState<Option[]>([]);
  const [specifications, setSpecifications] = useState<Specification[]>([]);
  const [deliveryConditions, setDeliveryConditions] = useState<
    DeliveryCondition[]
  >([]);
  const [variants, setVariants] = useState<ProductVariantForm[]>([]);
  const [variantImages, setVariantImages] = useState<Record<string, UploadChangeParam<UploadFile>>>({});
  const [variantOptions, setVariantOptions] = useState<VariantOption>({});
  const [imageKey, setImageKey] = useState<ProductVariantEnum>(ProductVariantEnum.color);
  const [brandQuery, categoryQuery] = useQueries({
    queries: [
      {
        queryKey: ["brands"],
        queryFn: getAllBrand,
      },
      {
        queryKey: ["categoires"],
        queryFn: getAllCategory,
      },
    ],
  });

  useEffect(() => {
    const newVariants = generateVariantCombinations(variantOptions);
    setVariants(newVariants);
  }, [variantOptions]);

  if (categoryQuery.isPending || brandQuery.isPending) {
    return <Loading />;
  }
  const brands = brandQuery.data?.data ?? [];
  const categories = categoryQuery.data?.data ?? [];
  const brandOptions = brands
    .filter((b) => b.status == ActiveStatus.Active)
    .map((brand) => ({
      label: brand.name,
      value: brand.id,
    }));
  const mainCatgoryOptions = categories
    .filter((c) => c.status == ActiveStatus.Active)
    .map((c) => ({ label: c.name, value: c.id }));
  const subCategories = categories.flatMap((c) => c.subCategories ?? []) ?? [];
  const subCategoriesLv2 =
    categories.flatMap(
      (c) => c.subCategories?.flatMap((sc) => sc.subCategories ?? []) ?? []
    ) ?? [];

  function handleMainCategoryChange(value: number) {
    const newCategoryOptions = subCategories
      .filter((c) => c.parentId == value)
      .map((c) => ({ label: c.name, value: c.id }));
    setSubCategoryOptions(newCategoryOptions);
    setCategoryOptions([]);
    form.setFieldsValue({
      mainCategoryId: value,
      subCategoryId: undefined,
      categoryId: undefined,
    });
  }
  function handleSubCategoryChange(value: number) {
    form.setFieldsValue({
      subCategoryId: value,
      categoryId: undefined,
    });
    if (form.getFieldValue("mainCategoryId") == undefined) {
      setCategoryOptions([]);
      return;
    }
    const newCategoryOptions = subCategoriesLv2
      .filter((c) => c.parentId == value)
      .map((c) => ({ label: c.name, value: c.id }));
    setCategoryOptions(newCategoryOptions);
  }

  function generateVariantCombinations(options: VariantOption): ProductVariantForm[] {
    const keys = Object.keys(options) as (keyof typeof options)[];
    if (keys.length === 0) return [];

    const combos = keys.reduce<Attribute[]>((acc, key) => {
      const values = options[key] || [];
      return acc.flatMap((combo) =>
        values.map((value) => ({
          ...combo,
          [key]: value,
        }))
      );
    }, [{}]);

    return combos.map((combo) => ({
      attributes: combo,
      enabled: true,
    }));
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("description", values.description?.toString() || "");
    formData.append("name", values.name);
    formData.append("code", values.code || "");
    formData.append("purchasePrice", values.purchasePrice?.toString() || "0");
    formData.append("salePrice", values.salePrice.toString());
    formData.append("discount", values.discount?.toString() || "0");
    formData.append("deliveryFee", values.deliveryFee?.toString() || "0");
    formData.append("quantity", values.quantity?.toString() || "0");
    formData.append("categoryId", values.categoryId.toString());
    formData.append("brandId", values.brandId.toString());
    formData.append("mainCategoryId", values.mainCategoryId.toString());
    formData.append("subCategoryId", values.subCategoryId.toString());
    formData.append("type", values.type.toString());
    formData.append("warranty", values.warranty || "");
    if (specifications && specifications.length > 0) {
      specifications.forEach((spec, index) => {
        formData.append(`specifications[${index}][title]`, spec.title);
        formData.append(
          `specifications[${index}][description]`,
          spec.description
        );
      });
    }
    if (deliveryConditions && deliveryConditions.length > 0) {
      deliveryConditions.forEach((condition, index) => {
        formData.append(
          `deliveryConditions[${index}][minimumQuantity]`,
          condition.minimumQuantity.toString()
        );
        if (condition.perUnitFee) {
          formData.append(
            `deliveryConditions[${index}][perUnitFee]`,
            condition.perUnitFee.toString()
          );
        }
        if (condition.totalFee) {
          formData.append(
            `deliveryConditions[${index}][totalFee]`,
            condition.totalFee.toString()
          );
        }
      });
    }
    if (variants && variants.length > 0) {
      variants
        .filter(v => v.enabled)
        .forEach((variant, index) => {
          if (variant.attributes) {
            Object.entries(variant.attributes ?? {}).forEach(([key, value]) => {
              formData.append(`variants[${index}][attributes][${key}]`, value);
            });
            if (variant.salePrice) {
              formData.append(`variants[${index}][salePrice]`, variant.salePrice.toString());
            }
            if (variant.code) {
              formData.append(`variants[${index}][code]`, variant.code);
            }
            if (variant.purchasePrice) {
              formData.append(`variants[${index}][purchasePrice]`, variant.purchasePrice.toString());
            }
            if (variant.discount) {
              formData.append(`variants[${index}][discount]`, variant.discount.toString());
            }
            if (variant.quantity) {
              formData.append(`variants[${index}][quantity]`, variant.quantity.toString());
            }
          }
        });
    }
    for (const [key, fileObj] of Object.entries(variantImages)) {
      const file = fileObj.fileList?.[0]?.originFileObj;
      if (file instanceof File) {
        formData.append(`variantImages[${key}]`, file);
      }
    }
    if (values.images) {
      values.images.fileList.forEach((file) => {
        if (file.originFileObj) {
          formData.append("images[]", file.originFileObj as File);
        }
      });
    }
    const res = await request<Product>({
      url: "/products",
      method: "POST",
      data: formData,
    });
    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("Create product successfully");
    navigate("/products");
  };

  const handleFormChange = (_: UploadData, allValues: UploadData) => {
    const mapped: VariantOption = {};
    (allValues.variantOptions ?? []).forEach((opt) => {
      if (opt?.key && Array.isArray(opt.values)) {
        mapped[opt.key] = opt.values;
      }
    });
    setVariantOptions(mapped);
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Product" />
      <div className="form-layout">
        <Form
          onFinish={ onFinish }
          name="Create Product"
          title="Create Product"
          labelAlign="right"
          layout="vertical"
          labelWrap={ true }
          onValuesChange={ handleFormChange }
          form={ form }
          initialValues={ {
            type: ProductType.Imported,
          } }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <Form.Item<Product>
              label="Product Name "
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Product name..." className="w-40 " />
            </Form.Item>
            <Form.Item<Product> label="Product Code" name="code">
              <Input placeholder="Product code..." />
            </Form.Item>
            <Form.Item<Product> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
            <Form.Item<Product>
              label="Main Category"
              name="mainCategoryId"
              rules={ [{ required: true }] }
            >
              <Select
                showSearch
                optionFilterProp="label"
                onChange={ handleMainCategoryChange }
                options={ mainCatgoryOptions }
              />
            </Form.Item>
            <Form.Item<Product>
              label="Sub Category"
              name="subCategoryId"
              rules={ [{ required: true }] }
            >
              <Select
                showSearch
                optionFilterProp="label"
                onChange={ handleSubCategoryChange }
                options={ subCategoryOptions }
              />
            </Form.Item>
            <Form.Item<Product>
              label="Category"
              name="categoryId"
              rules={ [{ required: true }] }
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={ categoryOptions }
              />
            </Form.Item>
            <Form.Item<Product>
              label="Brand"
              name="brandId"
              rules={ [{ required: true }] }
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={ brandOptions }
              />
            </Form.Item>
            <Form.Item<Product>
              label="Type"
              name="type"
              rules={ [{ required: true }] }
            >
              <Select options={ getOptionFromEnum(ProductType) } />
            </Form.Item>
            <Form.Item<Product> label="Purchase Price" name="purchasePrice">
              <InputNumber
                min={ 0 }
                placeholder="Purchase price..."
                style={ { width: "100%" } }
              />
            </Form.Item>
            <Form.Item<Product> label="Delivery Fee" name="deliveryFee">
              <InputNumber
                min={ 0 }
                placeholder="Delivery Fee..."
                style={ { width: "100%" } }
              />
            </Form.Item>
            <Form.Item<Product> label="Discount" name="discount">
              <InputNumber
                suffix="%"
                min={ 0 }
                placeholder="Discount..."
                style={ { width: "100%" } }
              />
            </Form.Item>
            <Form.Item<Product>
              label="Sale Price"
              name="salePrice"
              rules={ [{ required: true }] }
            >
              <InputNumber
                min={ 0 }
                placeholder="Sale price..."
                style={ { width: "100%" } }
              />
            </Form.Item>
            <Form.Item<Product>
              label="Quantity"
              name="quantity"
              rules={ [{ required: true }] }
            >
              <InputNumber
                min={ 0 }
                placeholder="Quantity..."
                style={ { width: "100%" } }
              />
            </Form.Item>
            <Form.Item<Product> label="Warranty" name="warranty">
              <Input placeholder="Warranty..." />
            </Form.Item>
          </div>
          <div>
            <Form.Item<Product> label="Image" name="images">
              <Upload
                onChange={ (info) => {
                  const fileList = info.fileList;
                  setFileList(fileList);
                } }
                multiple
                className="cursor-pointer"
                listType="picture-circle"
                fileList={ fileList }
                maxCount={ maxProductImages }
              >
                <UploadButton loading={ false } />
              </Upload>
            </Form.Item>
          </div>
          <Form.Item>
            <Form.List name="variantOptions">
              { (fields, { add, remove }) => (
                <VariantOptionBuilder fields={ fields } add={ add } remove={ remove } />
              ) }
            </Form.List>
            <VariantManager
              options={ variantOptions }
              variants={ variants }
              variantImages={ variantImages }
              imageKey={ imageKey }
              onVariantsChange={ setVariants }
              onVariantImagesChange={ setVariantImages }
              onImageKeyChange={ setImageKey }
            />
          </Form.Item>
          <Form.Item>
            <DeliveryConditionManager
              deliveryConditions={ deliveryConditions }
              onDeliveryConditionChange={ setDeliveryConditions }
            />
          </Form.Item>
          <Form.Item>
            <SpecificationManager
              specifications={ specifications }
              onSpecificationChange={ setSpecifications }
            />
          </Form.Item>
          <SubmitButtonGroup onCancel={ () => navigate("/products") } />
        </Form>
      </div>
    </div>
  );
}
