import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { getPromotionById } from "../../requests/promotion";
import { Button, Form, Input, message, Space } from "antd";
import PageTitle from "../../components/PageTitle";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { request } from "../../util/request";
import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import { FormError, Product, Promotion } from "../../types";
import { getAllProduct } from "../../requests/product";
import DisplayErrorMessage from "../../components/DisplayFormError";
import { FaTimes } from "react-icons/fa";

export default function SetPromotionProductPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const promotionId = Number(id);
  const query = {
    promotionId,
    withProducts: true,
  };
  const { data, isLoading } = useQuery({
    queryKey: ["promotions", query],
    queryFn: () => getPromotionById(promotionId, { ...query }),
  });
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchProductName, setSearchProductName] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    setSelectedProducts(data?.data?.products || []);
  }, [data]);
  async function onSubmit() {
    const selectedProductIds = selectedProducts.map((product) => product.id);
    const res = await request({
      method: "POST",
      url: `/promotions/${promotionId}/products`,
      data: {
        productIds: selectedProductIds,
      },
    });
    if (res.error) {
      const error = res.error.response?.data as FormError;
      message.error({
        content: <DisplayErrorMessage error={ error } />,
        duration: 5,
      });
      return;
    }
    message.success("Set promotion products successfully");
    navigate("/promotions");
  }
  if (isLoading) {
    return <Loading />;
  }
  async function handleSearch() {
    setIsSearching(true);
    const res = await getAllProduct({ search: searchProductName, perPage: 50 });
    const isPromotionActive = (promotion: Promotion) => {
      if (!promotion) return false;
      const now = new Date();
      const startDate = new Date(promotion.startDate);
      const endDate = new Date(promotion.endDate);
      return now >= startDate && now <= endDate;
    };
    if (res.data) {
      const products = res.data.filter(
        (product) =>
          !selectedProducts.find((p) => p.id === product.id) &&
          (!product.promotion || !isPromotionActive(product.promotion))
      );
      setProducts(products);
    }
    setIsSearching(false);
  }

  return (
    <div className="my-3">
      <PageTitle title="Set Promotion Product" />
      <div className="my-3">
        { selectedProducts.length === 0 ? (
          <div className="text-center py-3 text-lg font-semibold">
            No Product Selected.
          </div>
        ) : (
          <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 text-xs md:text-base">
            { selectedProducts.map((product) => (
              <div
                key={ product.id }
                className="flex flex-col w-full relative border pb-3"
                title={ product.name }
              >
                <img
                  className="object-fill w-full h-full aspect-square"
                  src={ product.images[0] }
                  alt={ product.name }
                />
                <span className="flex-1 text-center font-bold mt-1">
                  { product.name.length > 30 ? product.name.slice(0, 30) + "..." : product.name }
                </span>
                <span className="flex-1 text-center font-semibold">
                  ${ product.salePrice }
                </span>

                <FaTimes
                  onClick={ () =>
                    setSelectedProducts(
                      selectedProducts.filter((p) => p.id !== product.id)
                    )
                  }
                  className="absolute top-0 right-0 cursor-pointer bg-red-600"
                  size={ 24 }
                  color="white"
                />
              </div>
            )) }
          </div>
        ) }
      </div>
      <Form
        layout="vertical"
        title="Set Promotion Product"
        onFinish={ handleSearch }
      >
        <Space.Compact style={ { width: "100%" } } className="mb-3">
          <Input
            value={ searchProductName }
            placeholder="Search Product"
            onChange={ (e) => setSearchProductName(e.target.value) }
          />
          <Button htmlType="submit" type="primary">
            Search
          </Button>
        </Space.Compact>
        { products.length === 0 ? (
          <div className="text-center py-3 text-lg font-semibold">
            { isSearching ? "Searching product..." : "No Product Found" }
          </div>
        ) : (
          <div className="bg-white">
            <h6 className="text-xl font-bold text-center my-3">Select Product Below to add to promotion</h6>
            <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 text-xs md:text-base">
              { products.map((product) => (

                <div
                  key={ product.id }
                  className="flex flex-col cursor-pointer w-full border pb-3"
                  title={ product.name }
                  onClick={ () => {
                    setSelectedProducts([...selectedProducts, product]);
                    setProducts(products.filter((p) => p.id !== product.id));
                  } }
                >
                  <img
                    className="object-fill w-full h-full aspect-square"
                    src={ product.images[0] }
                    alt={ product.name }
                  />
                  <span className="flex-1 text-center font-bold mt-1">
                    { product.name.length > 30 ? product.name.slice(0, 30) + "..." : product.name }
                  </span>
                  <span className="flex-1 text-center font-semibold">
                    ${ product.salePrice }
                  </span>
                </div>
              )) }
            </div>
          </div>
        ) }
      </Form>
      <div className="mt-3">
        <SubmitButtonGroup
          onSubmit={ onSubmit }
          onCancel={ () => navigate("/promotions") }
        />
      </div>
    </div>
  );
}
