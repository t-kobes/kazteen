import type { Metadata } from "next";
import { InterestTest } from "@/components/test/InterestTest";

export const metadata: Metadata = {
  title: "Тест интересов",
  description: "36 утверждений по модели Холланда: узнай свой профиль интересов и какие профильные пары ЕНТ ему подходят. Бесплатно, без регистрации.",
};

export default function TestPage() {
  return <InterestTest />;
}
