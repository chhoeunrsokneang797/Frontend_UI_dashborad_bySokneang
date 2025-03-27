import { Form, Input, Select, Upload, FormProps, message } from "antd";
import type { Category, FormError, Option } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getOptionFromEnum } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import { useNavigate } from "react-router";
import { CategoryType } from "../../enums/categoryType";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";
type UploadData = Omit<Category, "image"> & {
  image?: UploadChangeParam<UploadFile>;
  mainCategory?: number;
};

export default function CreateCategoryPage() {
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [form] = Form.useForm<UploadData>();
  const [categoryType, setCategoryType] = useState<number>(
    CategoryType["Main Category"]
  );
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);

  const { data, isPending } = useQuery({
    queryKey: ["categories"],
    queryFn: getAllCategory,
  });
  if (isPending) {
    return <Loading />;
  }
  const categories = data?.data ?? [];
  const mainCatgoryOptions = categories
    .filter((c) => c.status == ActiveStatus.Active)
    .map((c) => ({ label: c.name, value: c.id }));
  const subCategories = categories.flatMap((c) => c.subCategories ?? []) ?? [];

  function handleCategoryTypeChange(value: number) {
    setCategoryType(value);
    form.setFieldsValue({
      mainCategory: undefined,
      parentId: undefined,
      type: value,
    });
    if (value == CategoryType["Sub Category"]) {
      setCategoryOptions(mainCatgoryOptions);
    }
    if (value == CategoryType["Sub Category Lv2"]) {
      if (form.getFieldValue("mainCategory") == undefined) {
        setCategoryOptions([]);
        return;
      }
      handleMainCategoryChange(form.getFieldValue("mainCategory"));
    }
  }
  function handleMainCategoryChange(value: number) {
    const newCategoryOptions = subCategories
      .filter((c) => c.parentId == value)
      .map((c) => ({ label: c.name, value: c.id }));
    setCategoryOptions(newCategoryOptions);
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("type", values.type.toString());
    if (values.parentId) {
      formData.append("parentId", values.parentId.toString());
    }
    if (values.description) {
      formData.append("description", values.description);
    }
    if (values.image && values.image.fileList.length > 0) {
      const uploadFile = values.image.fileList[0];
      formData.append("image", uploadFile.originFileObj as File);
    }
    const res = await request<Category>({
      url: "/categories",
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
    message.success("Category created successfully");
    navigate("/categories");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Category" />
      <div className=" form-layout">
        <Form
          onFinish={ onFinish }
          name="Create Category"
          title="Create Category"
          labelAlign="right"
          layout="vertical"
          labelWrap={ true }
          form={ form }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <Form.Item<Category>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<Category> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
            <Form.Item<Category>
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
              <Form.Item<Category>
                label="Parent Category"
                name="parentId"
                rules={ [{ required: true }] }
              >
                <Select options={ categoryOptions } />
              </Form.Item>
            ) }
          </div>
          <div>
            <Form.Item<Category> label="Image" name="image">
              <Upload
                onChange={ (info) => {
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
          </div>
          <SubmitButtonGroup onCancel={ () => navigate("/categories") } />
        </Form>
      </div>
    </div>
  );
}
