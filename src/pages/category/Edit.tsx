import { Form, Input, Select, Upload, FormProps, message } from "antd";
import type { Category, FormError, Option } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQueries } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useEffect, useMemo, useRef, useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { Navigate, useNavigate, useParams } from "react-router";
import { getAllCategory, getCategoryById } from "../../requests/category";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getOptionFromEnum } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import { CategoryType } from "../../enums/categoryType";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
type UploadData = Omit<Category, "image"> & {
  image?: UploadChangeParam<UploadFile>;
  mainCategory?: number;
  removedImage: string
};
export default function EditCategoryPage() {
  const { id } = useParams();
  const [form] = Form.useForm<UploadData>();
  const navigate = useNavigate();
  const categoryId = Number(id);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [categoryType, setCategoryType] = useState<number>(
    CategoryType["Main Category"]
  );
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState<
    number | undefined
  >(undefined);

  const oldImage = useRef("");
  const [categoryQuery, categoriesQuery] = useQueries({
    queries: [
      {
        queryKey: ["categories", categoryId],
        queryFn: () => getCategoryById(categoryId),
      },
      {
        queryKey: ["categories"],
        queryFn: getAllCategory,
      },
    ],
  });

  const category = categoryQuery.data?.data;
  const categories = useMemo(
    () => categoriesQuery.data?.data ?? [],
    [categoriesQuery.data]
  );
  const mainCatgoryOptions = useMemo(
    () =>
      categories
        .filter((c) => c.status == ActiveStatus.Active)
        .map((c) => ({ label: c.name, value: c.id })) ?? [],
    [categories]
  );
  const subCategories = useMemo(
    () => categories.flatMap((c) => c.subCategories ?? []),
    [categories]
  );
  useEffect(() => {
    if (!category) return;
    setCategoryType(category?.type ?? CategoryType["Main Category"]);
    if (category?.type == CategoryType["Sub Category"] && category?.parentId) {
      setSelectedMainCategoryId(category.parentId);
      setCategoryOptions(mainCatgoryOptions);
    }
    if (
      category?.type == CategoryType["Sub Category Lv2"] &&
      category?.parentId
    ) {
      const subCategory = subCategories.find((c) => c.id == category.parentId);
      if (subCategory) {
        const mainCategoryId = subCategory.parentId;
        const newCategoryOptions = subCategories
          .filter((c) => c.parentId == mainCategoryId)
          .map((c) => ({ label: c.name, value: c.id }));
        setSelectedMainCategoryId(mainCategoryId);
        setCategoryOptions(newCategoryOptions);
        form.setFieldValue("mainCategory", mainCategoryId);
      }
    }

    if (category.image) {
      const uploadFile: UploadFile = {
        url: category.image,
        uid: category.image,
        status: "done",
        name: category.image,
      };
      oldImage.current = category.image;
      setFileList([uploadFile]);
    }
    form.setFieldsValue({
      ...category,
      image: undefined,
    });
  }, [category, categories, mainCatgoryOptions, form, subCategories]);

  if (categoryQuery.isPending || categoriesQuery.isPending) {
    return <Loading />;
  }
  if (!category) {
    return <Navigate to="/404" />;
  }

  function handleCategoryTypeChange(value: number) {
    setCategoryType(value);
    form.setFieldsValue({
      type: value,
      mainCategory: undefined,
      parentId: undefined,
    });
    if (value == CategoryType["Sub Category"]) {
      setCategoryOptions(mainCatgoryOptions);
    }
    if (value == CategoryType["Sub Category Lv2"]) {
      if (selectedMainCategoryId == null) {
        setCategoryOptions([]);
        return;
      }
      handleMainCategoryChange(selectedMainCategoryId);
    }
  }
  function handleMainCategoryChange(value: number) {
    setSelectedMainCategoryId(value);
    const newCategoryOptions = subCategories
      .filter((c) => c.parentId == value)
      .map((c) => ({ label: c.name, value: c.id }));
    setCategoryOptions(newCategoryOptions);
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("type", values.type.toString());
    formData.append("parentId", values.parentId?.toString() ?? "");
    formData.append("description", values.description ?? "");
    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    if (values.removedImage) {
      formData.append("removedImage", values.removedImage);
    }
    formData.append("_method", "PUT");
    const res = await request<Category>({
      url: "/categories/" + categoryId,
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
    message.success("Category updated successfully");
    navigate("/categories");
  };

  return (
    <div className="my-3">
      <PageTitle title="Edit Category" />
      <div className="form-layout">
        <Form
          onFinish={ onFinish }
          name="Create Category"
          title="Create Category"
          labelAlign="right"
          labelWrap={ true }
          layout="vertical"
          form={ form }
        >
          <div className="form-layout-form">
            <Form.Item<UploadData>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<UploadData> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
            <Form.Item<UploadData>
              label="Category Type"
              name="type"
              rules={ [{ required: true }] }
            >
              <Select
                onChange={ handleCategoryTypeChange }
                options={ getOptionFromEnum(CategoryType) }
              />
            </Form.Item>
            { categoryType == CategoryType["Sub Category Lv2"] && (
              <>
                <Form.Item
                  label="Main Category"
                  name="mainCategory"
                  rules={ [{ required: true }] }
                >
                  <Select
                    onChange={ handleMainCategoryChange }
                    options={ mainCatgoryOptions }
                  />
                </Form.Item>
              </>
            ) }
            { categoryType != CategoryType["Main Category"] && (
              <Form.Item<UploadData>
                label="Parent Category"
                name="parentId"
                rules={ [{ required: true }] }
              >
                <Select options={ categoryOptions } />
              </Form.Item>
            ) }
          </div>
          <div>
            <Form.Item<UploadData> label="Image" name="image">
              <Upload
                onChange={ (info) => {
                  form.setFieldValue('removedImage', oldImage.current)
                  const fileList = info.fileList;
                  setFileList(fileList);
                } }
                className="cursor-pointer"
                listType="picture-circle"
                fileList={ fileList }
                maxCount={ 1 }
              >
                <UploadButton loading={ false } />
              </Upload>
            </Form.Item>
            <Form.Item<UploadData> name="removedImage" valuePropName="value">
              <Input type="hidden" />
            </Form.Item>
          </div>
          <Form.Item label={ null }>
            <SubmitButtonGroup onCancel={ () => navigate("/categories") } />
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
