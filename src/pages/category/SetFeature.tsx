import { Navigate, useNavigate, useParams } from "react-router";
import { getAllFeature } from "../../requests/feature";
import { request } from "../../util/request";
import { Checkbox, Form, message } from "antd";
import PageTitle from "../../components/PageTitle";
import SubmitButtonGroup from "../../components/SubmitButtonGroup";
import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import { useQueries } from "@tanstack/react-query";

export default function SetFeaturePage() {
  const { id } = useParams();
  const categoryId = Number(id);
  const navigate = useNavigate();
  const [selectedFeatureIds, setSelectedFeatureIds] = useState<number[]>([]);
  const [featureQuery, featureByCategoryQuery] = useQueries({
    queries: [
      {
        queryKey: ["features"],
        queryFn: getAllFeature,
      },
      {
        queryKey: ["features", categoryId],
        queryFn: () => getAllFeature({ categoryId }),
      },
    ],
  });
  useEffect(() => {
    if (featureByCategoryQuery.data?.data) {
      const featureIds = featureByCategoryQuery.data.data.map(
        (feature) => feature.id
      );
      setSelectedFeatureIds(featureIds);
    }
  }, [featureByCategoryQuery.data]);

  if (!categoryId) {
    return <Navigate to="/404" />;
  }
  if (featureQuery.isLoading || featureByCategoryQuery.isLoading) {
    return <Loading />;
  }
  function handleOnChange(id: number, checked: boolean) {
    if (checked) {
      setSelectedFeatureIds([...selectedFeatureIds, id]);
    } else {
      setSelectedFeatureIds(
        selectedFeatureIds.filter((featureIds) => featureIds !== id)
      );
    }
  }

  async function onFinish() {
    const res = await request({
      url: `/features/category/` + categoryId,
      method: "POST",
      data: {
        featureIds: selectedFeatureIds,
      },
    });
    if (res.error) {
      message.error("Something went wrong try again later.");
      return;
    }
    message.success("Set feature successfully");
    navigate("/categories");
  }
  function isChecked(id: number) {
    return selectedFeatureIds.includes(id)
  }

  return (
    <div className="my-3">
      <PageTitle title="Set Brands Related to Category" />
      <Form
        onFinish={ onFinish }
        name="Set Brands Related to Category"
        title="Set Brands Related to Category"
      >
        <div className="flex flex-wrap gap-6">
          { featureQuery.data?.data?.map((feature) => (
            <Form.Item key={ feature.id }>
              <Checkbox
                defaultChecked={ isChecked(feature.id) }
                className="font-semibold"
                onChange={ (e) => handleOnChange(feature.id, e.target.checked) }
              >
                { feature.name }
              </Checkbox>
            </Form.Item>
          )) }
        </div>
        <Form.Item label={ null }>
          <SubmitButtonGroup onCancel={ () => navigate("/categories") } />
        </Form.Item>
      </Form>
    </div>
  );
}
