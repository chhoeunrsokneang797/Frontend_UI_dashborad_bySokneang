import { request } from "../../util/request";
import { Role } from "../../types";
import { Form, FormProps, Input, Select, Spin } from "antd";
import { getRoleById } from "../../requests/role";
import { Navigate, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import PageTitle from "../../components/PageTitle";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getOptionFromEnum } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";

export default function EditRolePage() {
  const { id } = useParams();
  const roleId = Number(id);
  const navigate = useNavigate();

  const { data, isPending } = useQuery({
    queryKey: ["roles"],
    queryFn: () => getRoleById(roleId),
  });
  const role = data?.data;
  if (isPending) {
    return <Spin fullscreen={true} />;
  }
  if (!role) {
    return <Navigate to="/404" />;
  }

  const onFinish: FormProps<Role>["onFinish"] = async (values) => {
    const res = await request<Role>({
      url: "/roles/" + roleId,
      method: "PUT",
      data: values,
    });
    if (res.error) {
      console.log(res);
      return;
    }
    navigate("/roles");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Role" />
      <Form
        initialValues={{
          name: role.name,
          description: role.description,
          status: role.status,
        }}
        onFinish={onFinish}
        name="Create Role"
        title="Create Role"
        labelAlign="right"
        labelWrap={true}
        labelCol={{ span: 5 }}
      >
        <div className="input-form">
          <Form.Item<Role>
            label="Name"
            name="name"
            rules={[{ required: true }]}
          >
            <Input placeholder="Name..." />
          </Form.Item>
          <Form.Item<Role> label="Description" name="description">
            <Input placeholder="Description..." />
          </Form.Item>
          <Form.Item<Role> label="Status" name="status">
            <Select
              options={getOptionFromEnum(ActiveStatus)}
              placeholder="Select status..."
            />
          </Form.Item>
          {/* <Form.Item<Brand> label="Status" name="status"></Form.Item> */}
        </div>
        <Form.Item label={null}>
          <SubmitButtonGroup onCancel={() => navigate("/roles")} />
        </Form.Item>
      </Form>
    </div>
  );
}
