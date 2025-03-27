import { useQueries } from "@tanstack/react-query"
import { getAllBrand } from "../../requests/brand"
import { Navigate, useNavigate, useParams } from "react-router"
import Loading from "../../components/Loading";
import PageTitle from "../../components/PageTitle";
import { Checkbox, Form, message } from "antd";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useEffect, useState } from "react";
import { request } from "../../util/request";

export default function SetBrandPage() {
  const { id } = useParams();
  const categoryId = Number(id);
  const navigate = useNavigate();
  const [selectedBrandIds, setSelectedBrandIds] = useState<number[]>([])
  const [brandsQuery, brandByCategoryQuery] = useQueries({
    queries: [
      {
        queryKey: ["brands"],
        queryFn: getAllBrand
      },
      {
        queryKey: ["brands", categoryId],
        queryFn: () => getAllBrand({ categoryId })
      },
    ]
  });
  useEffect(() => {
    if (brandByCategoryQuery.data?.data) {
      const brandIds = brandByCategoryQuery.data.data.map(brand => brand.id)
      setSelectedBrandIds(brandIds)
    }
  }, [brandByCategoryQuery.data])

  if (!categoryId) {
    return <Navigate to="/404" />
  }
  if (brandsQuery.isLoading || brandByCategoryQuery.isLoading) {
    return <Loading />
  }
  function handleOnChange(id: number, checked: boolean) {
    if (checked) {
      setSelectedBrandIds([...selectedBrandIds, id])
    } else {
      setSelectedBrandIds(selectedBrandIds.filter(brandId => brandId !== id))
    }
  }

  async function onFinish() {
    const res = await request({
      method: "POST",
      url: `/brands/category/` + categoryId,
      data: {
        brandIds: selectedBrandIds
      }
    })
    if (res.error) {
      message.error("Something went wrong try again later.")
      return;
    }
    message.success("Set brand successfully")
    navigate("/categories")
  }

  function isChecked(id: number) {
    return selectedBrandIds.includes(id)
  }

  return <div className="my-3">
    <PageTitle title="Set Brands Related to Category" />
    <Form
      onFinish={ onFinish }
      name="Set Brands Related to Category"
      title="Set Brands Related to Category"
    >
      <div className="flex flex-wrap gap-6">
        {
          brandsQuery.data?.data?.map(brand => <Form.Item key={ brand.id }>
            <Checkbox defaultChecked={ isChecked(brand.id) } className="font-semibold" onChange={ (e) => handleOnChange(brand.id, e.target.checked) }>
              { brand.name }
            </Checkbox>
          </Form.Item>)
        }
      </div>
      <Form.Item label={ null }>
        <SubmitButtonGroup onCancel={ () => navigate("/categories") } />
      </Form.Item>
    </Form>
  </div>
}