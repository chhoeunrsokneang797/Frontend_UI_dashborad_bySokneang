type Props = {
  title: string;
};
export default function PageTitle(props: Props) {
  const { title } = props;
  return <h3 className="font-bold my-3 ml-3 text-xl">{title}</h3>;
}
