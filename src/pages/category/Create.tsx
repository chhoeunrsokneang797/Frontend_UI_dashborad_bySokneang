import { Form, Input, Select, Upload, FormProps, Spin } from "antd";
import { Category, Option } from "../../types";
import PageTitle from "../../components/PageTitle";
import { useQuery } from "@tanstack/react-query";
import { request } from "../../util/request";
import UploadButton from "../../components/UploadButton";
import { useState } from "react";
import { UploadChangeParam, UploadFile } from "antd/es/upload";
import { getAllCategory } from "../../requests/category";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getCategoyLevelOptions } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import { useNavigate } from "react-router";
type UploadData = Omit<Category, "image"> & {
  image?: UploadChangeParam<UploadFile>;
};

export default function CreateCategoryPage() {
  const navigate = useNavigate();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [categoryType, setCategoryType] = useState<number>(1);
  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState<
    number | null
  >(null);

  const { data, isPending } = useQuery({
    queryKey: ["categories"],
    queryFn: getAllCategory,
  });
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  const categories = data?.data ?? [];
  const mainCatgoryOptions = categories
    .filter((c) => c.status == ActiveStatus.Active)
    .map((c) => ({ label: c.name, value: c.id }));

  function handleCategoryTypeChange(value: number) {
    setCategoryType(value);
    if (value == 2) {
      setCategoryOptions(mainCatgoryOptions);
    }
    if (value == 3) {
      if (selectedMainCategoryId == null) {
        setCategoryOptions([]);
        return;
      }
      handleMainCategoryChange(selectedMainCategoryId);
    }
  }
  function handleMainCategoryChange(value: number) {
    setSelectedMainCategoryId(value);
    const selectedMainCategory = categories.find((c) => c.id == value);
    let subCategoryOptions: Option[] = [];
    if (selectedMainCategory) {
      subCategoryOptions = selectedMainCategory.subCategories
        .filter((c) => c.status == ActiveStatus.Active)
        .map((c) => ({ label: c.name, value: c.id }));
    }
    setCategoryOptions(subCategoryOptions);
  }

  const onFinish: FormProps<UploadData>["onFinish"] = async (values) => {
    const formData = new FormData();
    formData.append("name", values.name);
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
      console.log(res);
      return;
    }
    navigate("/categories");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Category" />
      <Form
        onFinish={onFinish}
        name="Create Category"
        title="Create Category"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
      >
        <div className="input-form">
          <Form.Item<Category>
            label="Name"
            name="name"
            rules={[{ required: true }]}
          >
            <Input placeholder="Name..." />
          </Form.Item>
          <Form.Item<Category> label="Description" name="description">
            <Input placeholder="Description..." />
          </Form.Item>
          <Form.Item
            label="Category Type"
            name="categoryType"
            rules={[{ required: true }]}
          >
            <Select
              onChange={handleCategoryTypeChange}
              options={getCategoyLevelOptions()}
            />
          </Form.Item>
          {categoryType == 3 && (
            <>
              <Form.Item
                label="Main Category"
                name="mainCategory"
                rules={[{ required: true }]}
              >
                <Select
                  onChange={handleMainCategoryChange}
                  options={mainCatgoryOptions}
                />
              </Form.Item>
            </>
          )}
          {categoryType != 1 && (
            <Form.Item<Category>
              label="Parent Category"
              name="parentId"
              rules={[{ required: true }]}
            >
              <Select options={categoryOptions} />
            </Form.Item>
          )}
          <Form.Item<Category> label="Image" name="image">
            <Upload
              onChange={(info) => {
                const fileList = info.fileList;
                setFileList(fileList);
              }}
              className="cursor-pointer"
              listType="picture-circle"
              fileList={fileList}
              maxCount={1}
            >
              <UploadButton loading={false} />
            </Upload>
          </Form.Item>
        </div>
        <SubmitButtonGroup onCancel={() => navigate("/categories")} />
      </Form>
    </div>
  );
}
