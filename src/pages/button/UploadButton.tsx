import { PlusOutlined } from "@ant-design/icons";

function UploadButton() {
  return (
    <div>
      <button
        style={{
          border: 0,
          width: 100,
          height: 100,
          borderRadius: 10,
          background: "#eee ",
          borderWidth: 600,
        }}
        type="button"
      >
        <PlusOutlined />
        <div style={{ marginTop: 8 }}>Upload</div>
      </button>
    </div>
  );
}

export default UploadButton;
