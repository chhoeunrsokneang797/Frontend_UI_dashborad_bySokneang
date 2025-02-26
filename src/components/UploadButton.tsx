import { LoadingOutlined, PlusOutlined } from "@ant-design/icons";
type Props = {
  loading: boolean;
};
export default function UploadButton(props: Props) {
  const { loading } = props;
  return (
    <button style={{ border: 0, background: "none" }} type="button">
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  );
}
