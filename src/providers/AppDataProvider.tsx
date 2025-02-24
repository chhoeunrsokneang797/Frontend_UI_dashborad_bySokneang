import { createContext, useContext, useState } from "react";
import { User } from "../types";
import { useQuery } from "@tanstack/react-query";
import { request } from "../util/request";

type AppData = {
  user: User | undefined;
  setUser: (user: User | undefined) => void;
};
const AppDataContext = createContext<AppData | undefined>(undefined);
const AppDataProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | undefined>(undefined);
  const accessToken = localStorage.getItem("access_token");
  const { data } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      return request<User>({ url: "/user" });
    },
    enabled: !!accessToken,
  });
  if (data) {
    setUser(data);
  }
  return <AppDataContext.Provider value={{ user, setUser }}>{children}</AppDataContext.Provider>;
};
const useAppDataContext = (): AppData => {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppDataContext must be used within a AppDataProvider");
  }
  return context;
};
export { AppDataProvider, useAppDataContext };
