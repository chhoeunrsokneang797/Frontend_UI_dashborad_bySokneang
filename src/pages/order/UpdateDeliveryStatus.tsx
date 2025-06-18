import { useQuery } from "@tanstack/react-query";
import { Form, Input, message, Select } from "antd";

import { getOrderById } from "../../requests/order";
import type { FormError, Order } from "../../types";
import DisplayErrorMessage from "../../components/DisplayFormError";
import { request } from "../../util/request";
import { useNavigate, useParams } from "react-router";
import { DeliveryStatus } from "../../enums/deliveryStatus";
import { getEnumLabel, getOptionFromEnum } from "../../util";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import Loading from "../../components/Loading";

type FormData = {
  newStatus: number;
};
export default function UpdateDeliveryStatusPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const orderId = Number(id);

  const orderQuery = useQuery({
    queryKey: ["order"],
    queryFn: () => getOrderById(orderId),
  });
  if (orderQuery.isLoading) {
    return <Loading />;
  }
  const currentStatus = orderQuery.data?.data?.deliveryStatus as number;

  const onFinish = async (values: FormData) => {
    if (currentStatus === values.newStatus) {
      message.error("Order status is already updated");
      return;
    }
    const res = await request<Order>({
      url: `/orders/update-delivery-status/${orderId}`,
      method: "PATCH",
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

    message.success("Order status updated successfully");
    navigate("/orders");
  };

  return (
    <>
      <h1>Edit Order Status</h1>
      <div className="form-layout">
        <Form
          onFinish={ onFinish }
          layout="vertical"
          initialValues={ {
            currentStatus: getEnumLabel(DeliveryStatus, currentStatus),
          } }
        >
          <div className="form-layout-form">
            <Form.Item label="Current Status" name="currentStatus">
              <Input readOnly />
            </Form.Item>
            <Form.Item<FormData>
              label="New Status"
              name="newStatus"
              rules={ [
                { required: true, message: "Please select a delivery status" },
              ] }
            >
              <Select
                placeholder="Select a status"
                options={ getOptionFromEnum(DeliveryStatus).filter(status => status.value !== currentStatus) }
              />
            </Form.Item>
          </div>
          <Form.Item label={ null }>
            <SubmitButtonGroup onCancel={ () => navigate("/orders") } />
          </Form.Item>
        </Form>
      </div>
    </>
  );
}
