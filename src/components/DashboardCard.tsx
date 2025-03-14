import Icon from "@ant-design/icons";
import { CustomIconComponentProps } from "@ant-design/icons/lib/components/Icon";

type Props = {
  title: string;
  count: number;
  icon: React.ComponentType<
    CustomIconComponentProps | React.SVGProps<SVGSVGElement>
  >;
};
export default function DashboardCard({ title, count, icon }: Props) {
  return (
    <div className="flex  w-3/5 bg-light  rounded-lg text-2xl h-36 shadow-3xl font-sans font-medium bg-white  mt-5 mb-5">
      <div className="ml-10 mt-16 text-orden ">
        <Icon component={icon} className="w-14 h-14 -ml-1 -mt-6" />
      </div>

      <div className="flex-col  ml-60 mt-7">
        <h1 className="font-sans text-lg font-medium text-slate-500 mt-2 ">
          {title}
        </h1>
        <h1 className="font-sans text-2xl font-medium  text-gray-600 ml-3">
          {count}
        </h1>
      </div>
    </div>
  );
}
