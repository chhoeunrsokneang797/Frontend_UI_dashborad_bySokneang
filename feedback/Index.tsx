import { useQuery } from "@tanstack/react-query";
import { Image, Table, TableProps } from "antd";
import Loading from "../../components/Loading";
import { Feedback, User } from "../../types";
import { defaultImage } from "../../constants";
import { getAllFeedback } from "../../requests/feedback";

export default function FeedbackIndex() {
  const query = {
    withUser: true,
  };
  const feedbackQuery = useQuery({
    queryKey: ["feedback", query],
    queryFn: () => getAllFeedback(query),
  });

  const feedback = feedbackQuery.data?.data;
  //   const abilities = profile?.abilities;

  const columns: TableProps<Feedback>["columns"] = [
    {
      key: "user",
      title: "User",
      dataIndex: "user",
      render: (user: User) => {
        return user.name;
      },
    },

    {
      key: "suggestion",
      title: "Suggestion",
      dataIndex: "suggestion",
    },
    {
      key: "image",
      title: "Image",
      dataIndex: "image",
      align: "center",
      render: (image: string | null) => (
        <Image src={image ?? defaultImage} width={80} alt="Brand Image" />
      ),
    },
  ];

  if (feedbackQuery.isPending) {
    return <Loading />;
  }

  return (
    <div className="main-page-header">
      <Table
        columns={columns}
        dataSource={feedback}
        rowKey="id"
        loading={feedbackQuery.isPending}
      />
    </div>
  );
}
