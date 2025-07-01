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
  Attribute,
  DeliveryCondition,
  FormError,
  Option,
  Product,
  ProductVariantForm,
  Specification,
  VariantOption,
} from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { Navigate, useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getProductById } from "../../requests/product";
import { getOptionFromEnum, urlToFile, } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import { ProductType } from "../../enums/productType";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
import { maxProductImages } from "../../constants";
import { ProductVariant as ProductVariantEnum } from '../../enums/productVariant';
import SpecificationManager from "./SpecificationManager";
import DeliveryConditionManager from "./DeliveryConditionManager";
import VariantManager from "./VariantManager";
import VariantOptionBuilder from "./VariantOptionBuilder";

interface VariantOptionInput {
  key: ProductVariantEnum;
  values: string[];
}

type UploadData = Omit<Product, "images"> & {
  images: UploadChangeParam<UploadFile>;
  variantOptions: VariantOptionInput[];
  removedImages: string[]
};

function normalizeAttributes(attrs: Record<string, string>): string {
  return JSON.stringify(
    Object.keys(attrs)
      .sort()
      .reduce((acc, key) => {
        acc[key] = attrs[key];
        return acc;
      }, {} as Record<string, string>)
  );
}

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = Number(id);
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
  const [imageKey, setImageKey] = useState<ProductVariantEnum>(ProductVariantEnum.color); const oldImages = useRef<string[]>([]);
  const [productQuery, brandQuery, categoryQuery] = useQueries({
    queries: [
      {
        queryKey: ["products", productId],
        queryFn: () => getProductById(productId),
      },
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
  const product = productQuery.data?.data;
  const brands = brandQuery.data?.data ?? [];
  const categories = useMemo(
    () => categoryQuery.data?.data ?? [],
    [categoryQuery.data]
  );
  const brandOptions = brands
    .filter((b) => b.status == ActiveStatus.Active)
    .map((brand) => ({
      label: brand.name,
      value: brand.id,
    }));
  const mainCatgoryOptions = categories
    .filter((c) => c.status == ActiveStatus.Active)
    .map((c) => ({ label: c.name, value: c.id }));
  const subCategories = useMemo(
    () => categories.flatMap((c) => c.subCategories ?? []) ?? [],
    [categories]
  );
  const subCategoriesLv2 = useMemo(
    () =>
      categories.flatMap(
        (c) => c.subCategories?.flatMap((sc) => sc.subCategories ?? []) ?? []
      ) ?? [],
    [categories]
  );

  const generateVariantCombinations = useCallback(
    (options: VariantOption, existing: ProductVariantForm[] = []) => {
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

      return combos.map((combo) => {
        const normalizedCombo = normalizeAttributes(combo);
        const matched = existing.find(
          (v) =>
            normalizeAttributes(v.attributes ?? {}) === normalizedCombo
        );

        return {
          attributes: combo,
          code: matched?.code,
          quantity: matched?.quantity,
          discount: matched?.discount,
          purchasePrice: matched?.purchasePrice,
          salePrice: matched?.salePrice,
          enabled: !!matched,
        };
      });
    },
    []
  );
  useEffect(() => {
    const newVariants = generateVariantCombinations(variantOptions, product?.variants);
    setVariants(newVariants);
  }, [variantOptions, product?.variants, generateVariantCombinations]);

  useEffect(() => {
    if (!product || categoryQuery.data?.data == undefined) return;
    setSubCategoryOptions(
      subCategories
        .filter((c) => c.parentId == product.mainCategoryId)
        .map((c) => ({ label: c.name, value: c.id }))
    );
    setCategoryOptions(
      subCategoriesLv2
        .filter((sc) => sc.parentId == product.subCategoryId)
        .map((sc) => ({ label: sc.name, value: sc.id }))
    );
    if (product.images) {
      product.images.forEach((image) => {
        const uploadFile: UploadFile = {
          url: image,
          uid: image,
          status: "done",
          name: image,
        };
        setFileList((prev) => [...prev, uploadFile]);
      });
      oldImages.current = product.images;
    }
    form.setFieldsValue({
      ...product,
      images: undefined,
    });
    if (product.deliveryConditions) {
      setDeliveryConditions(product.deliveryConditions);
    }
    if (product.specifications) {
      setSpecifications(product.specifications);
    }
    if (product?.variants) {
      setVariants(product.variants);
    }
    if (product.options) {
      form.setFieldsValue({
        variantOptions: Object.entries(product.options).map(([key, values]) => ({
          key: key as ProductVariantEnum,
          values
        }))
      });
      setVariantOptions(product.options)
    }
    if (product.variantImages) {
      const result: Record<string, UploadChangeParam<UploadFile>> = {};
      for (const [attributeKey, values] of Object.entries(product.variantImages)) {
        for (const [attributeValue, url] of Object.entries(values)) {
          const fullKey = `${attributeKey}.${attributeValue}`;
          result[fullKey] = {
            file: {
              uid: fullKey,
              name: `${fullKey}.jpg`, // You can change extension if needed
              url: url as string,
              status: 'done',
            },
            fileList: [
              {
                uid: fullKey,
                name: `${fullKey}.jpg`,
                url: url as string,
                status: 'done',
              },
            ],
          };
        }
      }
      setVariantImages(result)
    }
  }, [product, form, categoryQuery.data, subCategories, subCategoriesLv2]);
  if (
    categoryQuery.isPending ||
    brandQuery.isPending ||
    productQuery.isPending
  ) {
    return <Loading />;
  }
  if (!product) {
    return <Navigate to="/404" />;
  }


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
  const handleFormChange = (_: UploadData, allValues: UploadData) => {
    const mapped: VariantOption = {};
    (allValues.variantOptions ?? []).forEach((opt) => {
      if (opt?.key && Array.isArray(opt.values)) {
        mapped[opt.key] = opt.values;
      }
    });
    setVariantOptions(mapped);
  };

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("description", values.description?.toString() || "");
    formData.append("name", values.name);
    formData.append("code", values.code || "");
    formData.append("purchasePrice", values.purchasePrice?.toString() || "0");
    formData.append("salePrice", values.salePrice?.toString() || "0");
    formData.append("quantity", values.quantity?.toString() || "0");
    formData.append("status", values.status?.toString());
    formData.append("discount", values.discount?.toString() || "0");
    formData.append("deliveryFee", values.deliveryFee?.toString() || "0");
    formData.append("categoryId", values.categoryId.toString());
    formData.append("mainCategoryId", values.mainCategoryId.toString());
    formData.append("subCategoryId", values.subCategoryId.toString());
    formData.append("brandId", values.brandId.toString());
    formData.append("type", values.type.toString());
    formData.append("warranty", values.warranty || "");
    if (values.images) {
      values.images.fileList.forEach((file) => {
        if (file.originFileObj) {
          formData.append("images[]", file.originFileObj as File);
        }
      });
    }
    if (values.removedImages) {
      values.removedImages.forEach((image) => {
        formData.append("removedImages[]", image);
      });
    }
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
      const fileEntry = fileObj.fileList?.[0];
      if (fileEntry?.originFileObj instanceof File) {
        // ✅ New upload, real file
        formData.append(`variantImages[${key}]`, fileEntry.originFileObj);
      } else if (fileEntry?.url) {
        // ✅ Fallback: convert URL to File
        const file = await urlToFile(fileEntry.url, fileEntry.name)
        if (file instanceof File) {
          formData.append(`variantImages[${key}]`, file);
        }
      }

    }
    if (values.images) {
      values.images.fileList.forEach((file) => {
        if (file.originFileObj) {
          formData.append("images[]", file.originFileObj as File);
        }
      });
    }
    formData.append("_method", "PUT");
    const res = await request<Product>({
      url: "/products/" + productId,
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
    message.success("Product updated successfully");
    navigate("/products");
  };

  return (
    <div className="my-3">
      <PageTitle title="Edit Product" />
      <div className=" form-layout">
        <Form
          onFinish={ onFinish }
          onValuesChange={ handleFormChange }
          name="Create Product"
          title="Create Product"
          labelAlign="right"
          layout="vertical"
          labelWrap={ true }
          form={ form }
        >
          <div className="form-layout-form">
            <Form.Item<UploadData>
              label="Product Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="name..." />
            </Form.Item>
            <Form.Item<UploadData> label="Product Code" name="code">
              <Input placeholder="Product code..." />
            </Form.Item>
            <Form.Item<UploadData> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
            <Form.Item<UploadData>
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
            <Form.Item<UploadData>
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
            <Form.Item<UploadData>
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
            <Form.Item<UploadData>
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
            <Form.Item<UploadData> label="Purchase Price" name="purchasePrice">
              <InputNumber
                min={ 0 }
                placeholder="Purchase Price..."
                style={ { width: "100%" } }
              />
            </Form.Item>
            <Form.Item<UploadData>
              label="Sale Price"
              name="salePrice"
              rules={ [{ required: true }] }
            >
              <InputNumber
                min={ 0 }
                placeholder="Sale Price..."
                style={ { width: "100%" } }
              />
            </Form.Item>
            <Form.Item<UploadData>
              label="Quantity"
              name="quantity"
              rules={ [{ required: true }] }
            >
              <InputNumber
                min={ 0 }
                placeholder="quantity..."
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
                min={ 0 }
                placeholder="Discount..."
                style={ { width: "100%" } }
                suffix="%"
              />
            </Form.Item>
            <Form.Item<Product> label="Warranty" name="warranty">
              <Input placeholder="Warranty..." />
            </Form.Item>
            <Form.Item<UploadData>
              label="Type"
              name="type"
              rules={ [{ required: true }] }
            >
              <Select
                options={ getOptionFromEnum(ProductType) }
                placeholder="Select Type..."
              />
            </Form.Item>
            <Form.Item<UploadData> label="Status" name="status">
              <Select
                options={ getOptionFromEnum(ActiveStatus) }
                placeholder="Select Status..."
              />
            </Form.Item>
            <Form.Item<UploadData>
              className="col-span-2"
              label="Images"
              name="images"
            >
              <Upload
                onChange={ (info) => {
                  if (info.file.status === "removed") {
                    const removedImages =
                      form.getFieldValue("removedImages") || [];
                    form.setFieldValue("removedImages", [
                      ...removedImages,
                      info.file.name,
                    ]);
                  }
                  const fileList = info.fileList;
                  setFileList(fileList);
                } }
                className="cursor-pointer"
                listType="picture-circle"
                fileList={ fileList }
                maxCount={ maxProductImages }
                multiple
              >
                <UploadButton loading={ false } />
              </Upload>
            </Form.Item>
            <Form.Item<UploadData> name="removedImages" valuePropName="value">
              <Input type="hidden" />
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
