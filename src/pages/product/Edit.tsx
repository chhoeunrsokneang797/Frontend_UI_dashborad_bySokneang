import {
  Form,
  Input,
  Select,
  Upload,
  FormProps,
  message,
  InputNumber,
  TableProps,
  Space,
  Button,
  Table,
  Image,
} from "antd";
import type {
  Attribute,
  DeliveryCondition,
  FormError,
  Option,
  Product,
  ProductVariantForm,
  Specification,
} from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useState, useMemo, useRef } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import { getAllBrand } from "../../requests/brand";
import { Navigate, useNavigate, useParams } from "react-router";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getProductById } from "../../requests/product";
import { getOptionFromEnum, urlToFile } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import { ProductType } from "../../enums/productType";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
import { maxProductImages } from "../../constants";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import EditSpecificationModal from "./EditSpecificationModal";
import NewSpecificationModal from "./NewSpecificationModal";
import NewDeliveryConditionModal from "./NewDeliveryConditionModel";
import EditDeliveryConditionModal from "./EditDeliveryConditionModel";
import NewVariantModal from "./NewVariantModal";
import EditVariantModal from "./EditVariantModal";
import { v4 as uuidv4 } from "uuid";


type UploadData = Omit<Product, "images"> & {
  images: UploadChangeParam<UploadFile>;
  removedImages: string[];
};

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = Number(id);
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
  const [deliveryConditions, setDeliveryConditions] = useState<
    DeliveryCondition[]
  >([]);
  const [selectedSpecification, setSelectedSpecification] =
    useState<Specification>();
  const [selectedDeliveryCondition, setSelectedDeliveryCondition] =
    useState<DeliveryCondition>();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantForm>();
  const oldImages = useRef<string[]>([]);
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

  useEffect(() => {
    (async () => {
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
      setDeliveryConditions(product.deliveryConditions || []);
      setSpecifications(product.specifications || []);
      if (product.variants) {
        const newVariants = await Promise.all(
          product.variants.map(async (variant) => {
            const key = uuidv4();
            if (typeof variant.image === "string") {
              const name = variant.image.split("/").pop() || "image.jpg";
              const file = await urlToFile(variant.image, name);
              return {
                ...variant,
                image: file,
                key
              };
            }
            return ({ ...variant, key });
          })
        );
        setVariants(newVariants);
      }
    })()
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
            if (variant.image instanceof File) {
              formData.append(`variantImages[${variant.key}]`, variant.image);
            } else {
              const uploadFile = variant.image as UploadChangeParam<UploadFile>
              if (uploadFile.file && uploadFile.file.originFileObj) {
                formData.append(`variantImages[${variant.key}]`, uploadFile.file.originFileObj as File);
              }
            }
          }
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
      render: (value: number) => value || 0,
    },
    {
      title: "Per Unit Fee",
      dataIndex: "perUnitFee",
      key: "perUnitFee",
      render: (value: number) => value || 0,
    },
    {
      title: "Total Fee",
      dataIndex: "totalFee",
      key: "totalFee",
      render: (value: number) => (value ? `${value}` : "-"),
    },
    {
      align: "center",
      title: "Action",
      key: "action",
      render: (_, record: DeliveryCondition, index: number) => (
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
                prevConditions.filter((_, i) => i !== index)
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
      key: "image3",
      render: (image: UploadChangeParam<UploadFile> | File | undefined) => {
        let imageUrl: string | undefined;
        if (!image) {
          return "-";
        }
        if (image instanceof File) {
          imageUrl = URL.createObjectURL(image);
        } else if ('file' in image && image.file) {
          const { originFileObj, url, thumbUrl } = image.file;
          if (originFileObj instanceof File) {
            imageUrl = URL.createObjectURL(originFileObj);
          } else {
            imageUrl = url || thumbUrl;
          }
        }
        return imageUrl ? (
          <Image
            src={ imageUrl }
            width={ 50 }
            height={ 50 }
            alt="variant"
          />
        ) : (
          "-"
        );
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
      <PageTitle title="Edit Product" />
      <div className=" form-layout">
        <Form
          onFinish={ onFinish }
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
              >
                <UploadButton loading={ false } />
              </Upload>
            </Form.Item>
            <Form.Item<UploadData> name="removedImages" valuePropName="value">
              <Input type="hidden" />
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
            setModalStatus({ ...modalStatus, newDeliveryCondition: false });
          } }
        />
      ) }

      { selectedDeliveryCondition && (
        <EditDeliveryConditionModal
          deliveryCondition={ selectedDeliveryCondition }
          onClose={ () => setSelectedDeliveryCondition(undefined) }
          onSave={ (condition) => {
            const existingCondition = deliveryConditions.find(
              (c) =>
                c.minimumQuantity === condition.minimumQuantity &&
                c.minimumQuantity !== selectedDeliveryCondition.minimumQuantity
            );

            if (existingCondition) {
              message.error(
                "Condition for minimum quantity " +
                condition.minimumQuantity +
                " already exists"
              );
              return;
            }

            const newConditions = [...deliveryConditions];
            const index = newConditions.findIndex(
              (d) =>
                d.minimumQuantity === selectedDeliveryCondition.minimumQuantity
            );

            if (index !== -1) {
              newConditions[index] = condition;
              setDeliveryConditions(newConditions);
            }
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
