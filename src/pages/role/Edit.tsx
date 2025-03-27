import { request } from "../../util/request";
import type { FormError, Role } from "../../types";
import { Form, FormProps, Input, message, Select } from "antd";
import { getRoleById } from "../../requests/role";
import { Navigate, useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import PageTitle from "../../components/PageTitle";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { getOptionFromEnum } from "../../util";
import { ActiveStatus } from "../../enums/activeStatus";
import DisplayErrorMessage from "../../components/DisplayFormError";
import Loading from "../../components/Loading";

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
    return <Loading />;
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
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("Role updated successfully");
    navigate("/roles");
  };

  return (
    <div className="my-3">
      <PageTitle title="Create Role" />
      <div className="form-layout">
        <Form
          initialValues={ {
            name: role.name,
            description: role.description,
            status: role.status,
          } }
          onFinish={ onFinish }
          name="Create Role"
          title="Create Role"
          labelAlign="right"
          labelWrap={ true }
          layout="vertical"
        >
          <div className="form-layout-form">
            <Form.Item<Role>
              label="Name"
              name="name"
              rules={ [{ required: true }] }
            >
              <Input placeholder="Name..." />
            </Form.Item>
            <Form.Item<Role> label="Description" name="description">
              <Input placeholder="Description..." />
            </Form.Item>
            <Form.Item<Role> label="Status" name="status">
              <Select
                options={ getOptionFromEnum(ActiveStatus) }
                placeholder="Select status..."
              />
            </Form.Item>
            {/* <Form.Item<Brand> label="Status" name="status"></Form.Item> */ }
          </div>
          <Form.Item label={ null }>
            <SubmitButtonGroup onCancel={ () => navigate("/roles") } />
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
