import {
  Form,
  Input,
  Select,
  Upload,
  FormProps,
  message,
  InputNumber,
  Button,
  Space,
  Table,
  TableProps,
  Image,
} from "antd";
import type {
  Product,
  Option,
  FormError,
  Specification,
  ProductVariantForm,
  Attribute,
} from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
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
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import NewSpecificationModal from "./NewSpecificationModal";
import EditSpecificationModal from "./EditSpecificationModal";
import { DeliveryCondition } from "../../types/models/deliveryCondition";
import NewDeliveryConditionModal from "./NewDeliveryConditionModel";
import EditDeliveryConditionModal from "./EditDeliveryConditionModel";
import NewVariantModal from "./NewVariantModal";
import EditVariantModal from "./EditVariantModal";
type UploadData = Omit<Product, "images"> & {
  images: UploadChangeParam<UploadFile>;
};

export default function CreateProductPage() {
  const navigate = useNavigate();
  const [form] = Form.useForm<UploadData>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState<Option[]>([]);
  const [specifications, setSpecifications] = useState<Specification[]>([]);
  const [variants, setVariants] = useState<ProductVariantForm[]>([]);
  const [modalStatus, setModalStatus] = useState({
    newSpecification: false,
    newDeliveryCondition: false,
    newVariant: false,
  });
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantForm>();
  const [selectedSpecification, setSelectedSpecification] =
    useState<Specification>();
  const [deliveryConditions, setDeliveryConditions] = useState<
    DeliveryCondition[]
  >([]);
  const [selectedDeliveryCondition, setSelectedDeliveryCondition] =
    useState<DeliveryCondition>();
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
      variants.forEach((variant, index) => {
        if (variant.attributes && variant.attributes.length > 0) {
          formData.append(`variants[${index}][key]`, variant.key.toString());
          formData.append(`variants[${index}][salePrice]`, variant.salePrice.toString());
          variant.attributes.forEach((attribute, attrIndex) => {
            const [key, value] = Object.entries(attribute)[0]; // e.g., {color: "Red"}
            formData.append(`variants[${index}][attributes][${attrIndex}][${key}]`, value);
          });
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
          if (variant.image) {
            const uploadFile = variant.image as UploadChangeParam<UploadFile>
            if (uploadFile.file && uploadFile.file.originFileObj) {
              formData.append(`variantImages[${variant.key}]`, uploadFile.file.originFileObj as File);
            }
          }
        }
      });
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
  const specificationsColumns: TableProps<Specification>["columns"] = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      align: "center",
      title: "Action",
      dataIndex: "title",
      key: "action",
      render: (title: string) => (
        <Space>
          <Button
            size="small"
            variant="solid"
            color="blue"
            htmlType="button"
            onClick={ () => {
              setSelectedSpecification(
                specifications.find((s) => s.title == title)
              );
            } }
          >
            <EditOutlined />
          </Button>
          <Button
            size="small"
            variant="solid"
            color="red"
            htmlType="button"
            onClick={ () => {
              const newSpecifications = [...specifications];
              const index = newSpecifications.findIndex(
                (s) => s.title == title
              );
              newSpecifications.splice(index, 1);
              setSpecifications(newSpecifications);
            } }
          >
            <DeleteOutlined />
          </Button>
        </Space>
      ),
    },
  ];
  const deliveryConditionColumns: TableProps<DeliveryCondition>["columns"] = [
    {
      title: "Minimum Quantity",
      dataIndex: "minimumQuantity",
      key: "minimumQuantity",
    },
    {
      title: "Per Unit Fee",
      dataIndex: "perUnitFee",
      key: "perUnitFee",
      render: (value: number) => value || "-",
    },
    {
      title: "Total Fee",
      dataIndex: "totalFee",
      key: "totalFee",
      render: (value: number) => value || "-",
    },
    {
      align: "center",
      title: "Action",
      key: "action",
      render: (_, record: DeliveryCondition) => (
        <Space>
          <Button
            size="small"
            variant="solid"
            color="blue"
            htmlType="button"
            onClick={ () => {
              setSelectedDeliveryCondition(record);
            } }
          >
            <EditOutlined />
          </Button>
          <Button
            size="small"
            variant="solid"
            color="red"
            htmlType="button"
            onClick={ () => {
              setDeliveryConditions((prevConditions) =>
                prevConditions.filter((d) => d !== record)
              );
            } }
          >
            <DeleteOutlined />
          </Button>
        </Space>
      ),
    },
  ];
  const variantColumns: TableProps<ProductVariantForm>["columns"] = [
    {
      title: "Variant",
      dataIndex: "attributes",
      key: "attributes",
      render: (attributes: Attribute[]) => {
        if (!attributes || attributes.length === 0) return "-";
        return attributes.map((attr, index) => {
          const [key, value] = Object.entries(attr)[0];
          return (
            <span key={ index }>
              <span className="font-semibold capitalize">{ key }: </span>
              <span className="capitalize">{ value }</span>
              { index < attributes.length - 1 && ', ' }
            </span>
          );
        });
      },
    },
    {
      title: "Sale Price",
      dataIndex: "salePrice",
      key: "salePrice",
    },
    {
      title: "Discount",
      dataIndex: "discount",
      key: "discount",
      render: (discount: number) => discount ? `${discount.toFixed(2)}%` : "-"
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image: UploadChangeParam<UploadFile>) => {
        if (image && image.file) {
          const imageUrl = image.file.originFileObj
            ? URL.createObjectURL(image.file.originFileObj)
            : image.file.url || image.file.thumbUrl;
          return imageUrl ? <Image src={ imageUrl } width={ 50 } height={ 50 } /> : "-";
        }
        return "-";
      }
    },
    {
      align: "center",
      title: "Action",
      key: "action",
      render: (_, record: ProductVariantForm) => (
        <Space>
          <Button
            size="small"
            variant="solid"
            color="blue"
            htmlType="button"
            onClick={ () => {
              setSelectedVariant(record);
            } }
          >
            <EditOutlined />
          </Button>
          <Button
            size="small"
            variant="solid"
            color="red"
            htmlType="button"
            onClick={ () => {
              setVariants((prevVariants) =>
                prevVariants.filter((v) => v.key !== record.key)
              );
            } }
          >
            <DeleteOutlined />
          </Button>
        </Space>
      ),
    }
  ]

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
                className="cursor-pointer"
                listType="picture-circle"
                fileList={ fileList }
                maxCount={ maxProductImages }
              >
                <UploadButton loading={ false } />
              </Upload>
            </Form.Item>
          </div>
          <div className="mb-3">
            <div className="flex gap-3 items-center">
              <h6>Product Variants</h6>
              <Button
                size="small"
                variant="solid"
                color="green"
                title="Add New Specification"
                onClick={ () => setModalStatus({ ...modalStatus, newVariant: true }) }
              >
                <PlusOutlined />
              </Button>
            </div>
            { variants.length > 0 && (
              <Table
                rowKey="key"
                pagination={ false }
                dataSource={ variants }
                columns={ variantColumns }
              />
            ) }
          </div>
          <div className="mb-3">
            <div className="flex gap-3 items-center">
              <h6>Specifications</h6>
              <Button
                size="small"
                variant="solid"
                color="green"
                title="Add New Specification"
                onClick={ () => setModalStatus({ ...modalStatus, newSpecification: true }) }
              >
                <PlusOutlined />
              </Button>
            </div>
            { specifications.length > 0 && (
              <Table
                rowKey="title"
                pagination={ false }
                dataSource={ specifications }
                columns={ specificationsColumns }
              />
            ) }
          </div>
          <div className="mb-3">
            <div className="flex gap-3 items-center">
              <h6>Delivery Conditions</h6>
              <Button
                size="small"
                variant="solid"
                color="green"
                title="Add New Delivery Condition"
                onClick={ () => setModalStatus({ ...modalStatus, newDeliveryCondition: true }) }
              >
                <PlusOutlined />
              </Button>
            </div>
            { deliveryConditions.length > 0 && (
              <Table
                rowKey={ (_, index) => `delivery-${index}` }
                pagination={ false }
                dataSource={ deliveryConditions }
                columns={ deliveryConditionColumns }
              />
            ) }
          </div>
          <SubmitButtonGroup onCancel={ () => navigate("/products") } />
        </Form>
      </div>
      { modalStatus.newVariant && (
        <NewVariantModal
          onClose={ () => setModalStatus({ ...modalStatus, newVariant: false }) }
          onSave={ (variant) => {
            setVariants([...variants, variant]);
            setModalStatus({ ...modalStatus, newVariant: false });
          } }
        />
      ) }
      { modalStatus.newSpecification && (
        <NewSpecificationModal
          onClose={ () => setModalStatus({ ...modalStatus, newSpecification: false }) }
          onSave={ (specification) => {
            if (!specification.title || !specification.description) {
              return;
            }
            if (specifications.find((s) => s.title === specification.title)) {
              message.error("Specification already exists");
              return;
            }
            setSpecifications([...specifications, specification]);
            setModalStatus({ ...modalStatus, newSpecification: false });
          } }
        />
      ) }
      { selectedSpecification && (
        <EditSpecificationModal
          specification={ selectedSpecification }
          onClose={ () => setSelectedSpecification(undefined) }
          onSave={ (specification) => {
            if (!specification.title || !specification.description) {
              return;
            }
            if (
              specifications.find(
                (s) =>
                  s.title === specification.title &&
                  specification.title !== selectedSpecification.title
              )
            ) {
              message.error("Specification title already exists");
              return;
            }
            const newSpecifications = [...specifications];
            const index = newSpecifications.findIndex(
              (s) => s.title === specification.title
            );
            newSpecifications[index] = specification;
            setSpecifications(newSpecifications);
            setSelectedSpecification(undefined);
          } }
        />
      ) }

      { modalStatus.newDeliveryCondition && (
        <NewDeliveryConditionModal
          onClose={ () => setModalStatus({ ...modalStatus, newDeliveryCondition: false }) }
          onSave={ (condition) => {
            const existCondition = deliveryConditions.find(
              (c) => c.minimumQuantity === condition.minimumQuantity
            );
            if (existCondition) {
              message.error(
                "Condition for minimum quantity " +
                condition.minimumQuantity +
                " already exit"
              );
              return;
            }
            setDeliveryConditions([...deliveryConditions, condition]);
            setModalStatus({ ...modalStatus, newDeliveryCondition: false })
          } }
        />
      ) }

      { selectedDeliveryCondition && (
        <EditDeliveryConditionModal
          deliveryCondition={ selectedDeliveryCondition }
          onClose={ () => setSelectedDeliveryCondition(undefined) }
          onSave={ (condition) => {
            const newConditions = [...deliveryConditions];
            const index = newConditions.findIndex(
              (d) =>
                d.minimumQuantity === selectedDeliveryCondition.minimumQuantity
            );
            newConditions[index] = condition;
            setDeliveryConditions(newConditions);
            setSelectedDeliveryCondition(undefined);
          } }
        />
      ) }
      { selectedVariant && (
        <EditVariantModal
          variant={ selectedVariant }
          onClose={ () => setSelectedVariant(undefined) }
          onSave={ (variant) => {
            const newVariants = [...variants];
            const index = newVariants.findIndex((v) => v.key === variant.key);
            if (index !== -1) {
              newVariants[index] = variant;
              setVariants(newVariants);
            }
            setSelectedVariant(undefined);
          } }
        />
      ) }
    </div>
  );
}
