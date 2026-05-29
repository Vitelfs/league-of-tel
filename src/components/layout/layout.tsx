import { ReactNode } from "react";
import Header from "./header";

interface props {
  children: ReactNode;
}

export default function Layout({ children }: props) {
  return (
    <div className="w-screen h-screen flex-col flex">
      <Header />
      <div className="flex w-full h-full bg-accent">{children}</div>
    </div>
  );
}
