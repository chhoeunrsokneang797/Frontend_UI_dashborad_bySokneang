import Icon from "@ant-design/icons";
import { CustomIconComponentProps } from "@ant-design/icons/lib/components/Icon";

type Props = {
  title: string;
  count: number;
  icon: React.ForwardRefExoticComponent<CustomIconComponentProps>;
};
export default function DashboardCard({ title, count, icon }: Props) {
  return (
    <div className="flex rounded-lg text-2xl h-36 shadow-3xl bg-white justify-between p-6 md:p-8 items-center">
      <Icon component={icon} style={{ fontSize: "3.5rem", color: "tomato" }} />
      <div className="flex flex-col items-center text-slate-600">
        <h1 className="text-lg font-bold">{title}</h1>
        <h2 className="text-2xl font-semibold">{count}</h2>
      </div>
    </div>
  );
}
