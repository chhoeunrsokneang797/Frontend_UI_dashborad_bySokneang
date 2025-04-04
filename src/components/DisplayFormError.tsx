import { ReactNode } from "react";
import type { FormError } from "../types";
import { Space } from "antd";

export default function DisplayErrorMessage({ error }: { error: FormError | null }) {
  if (!error) {
    return <div>Something went wrong.</div>;
  }
  if (error.message) {
    return <div>{ error.message }</div>;
  }
  if (typeof error.error === "string") {
    return <div>{ error.error }</div>;
  }
  if (error.error.message) {
    return <div>{ error.error.message }</div>;
  }

  const errorMessage: ReactNode[] = Object.entries(error.errors).map(([key, value]) => (
    <div key={ key } className="text-start">
      <Space>
        <span className="capitalize">{ key }</span>
        <span>:</span>
        <span>{ value[0] }</span>
      </Space>
    </div>
  ));

  return <div>{ errorMessage }</div>;
}
