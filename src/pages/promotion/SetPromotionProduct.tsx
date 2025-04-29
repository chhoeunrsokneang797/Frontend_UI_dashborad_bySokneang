import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { getPromotionById } from "../../requests/promotion";
import { Button, Flex, Form, Input, message, Space, Tag } from "antd";
import PageTitle from "../../components/PageTitle";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { request } from "../../util/request";
import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import { FormError, Product } from "../../types";
import { getAllProduct } from "../../requests/product";
import DisplayErrorMessage from "../../components/DisplayFormError";

export default function SetPromotionProductPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const promotionId = Number(id);
  const query = {
    promotionId,
    withProducts: true
  }
  const { data, isLoading } = useQuery({
    queryKey: ["promotions", query],
    queryFn: () => getPromotionById(promotionId, { ...query })
  })
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([])
  const [searchProductName, setSearchProductName] = useState("");

  useEffect(() => {
    setSelectedProducts(data?.data?.products || [])
  }, [data])
  async function onSubmit() {
    const selectedProductIds = selectedProducts.map(product => product.id);
    const res = await request({
      method: "POST",
      url: `/promotions/${promotionId}/products`,
      data: {
        productIds: selectedProductIds
      }
    })
    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("Set promotion products successfully")
    navigate("/promotions")
  }
  if (isLoading) {
    return <Loading />
  }
  async function handleSearch() {
    const res = await getAllProduct({ search: searchProductName })
    if (res.data) {
      const products = res.data.filter(product => !selectedProducts.find(p => p.id === product.id))
      setProducts(products);
    }
  }

  return (
    <div className="my-3">
      <PageTitle title="Set Promotion Product" />
      <div className="my-3">
        { selectedProducts.length === 0 ? (
          <div className="text-center py-3 text-lg font-semibold">No Product Selected.</div>
        ) : <Flex gap={ 8 } wrap="wrap">
          {
            selectedProducts.map(product => (
              <Tag
                closable
                color="#108ee9"
                onClose={ () => setSelectedProducts(selectedProducts.filter(p => p.id !== product.id)) }
                key={ product.id }>{ product.name }</Tag>
            ))
          }
        </Flex>
        }
      </div>
      <Form layout="vertical" title="Set Promotion Product" onFinish={ handleSearch }>
        <Space.Compact style={ { width: '100%' } } className="mb-3">
          <Input value={ searchProductName } placeholder="Search Product" onChange={ e => setSearchProductName(e.target.value) } />
          <Button type="primary">Search</Button>
        </Space.Compact>
        { products.length === 0 ? (
          <div className="text-center py-3 text-lg font-semibold">
            No Product Found
          </div>
        ) : (
          <ul className="bg-white p-3 rounded-lg">
            { products
              .map(product => (
                <li key={ product.id }
                  onClick={ () => {
                    setSelectedProducts([...selectedProducts, product])
                    setProducts(products.filter(p => p.id !== product.id))
                  } }
                  className="cursor-pointer hover:bg-gray-100 p-2 rounded-lg">
                  { product.name }
                </li>
              )) }
          </ul>
        ) }
      </Form>
      <div className="mt-3">
        <SubmitButtonGroup onSubmit={ onSubmit } onCancel={ () => navigate("/promotions") } />
      </div>
    </div>
  );
}
