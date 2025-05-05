import { Modal } from "antd";
import { Product } from "../../types";

type Props = {
  product: Product;
  onClose: () => void;
}

export default function ProductSpecification({ product, onClose }: Props) {
  return (
    <Modal centered open={ true } onCancel={ onClose } onOk={ onClose } onClose={ onClose } title="Product Specifications">
      { product.specifications?.length == 0 && <div className="text-center my-3">No specifications found</div> }
      <ul className="list-disc list-inside">
        {
          product.specifications?.map(specification => (
            <li key={ specification.title }>
              <span className="font-semibold capitalize">{ specification.title } : </span>
              <span>{ specification.description }</span>
            </li>
          ))
        }
      </ul>
    </Modal>
  );
}