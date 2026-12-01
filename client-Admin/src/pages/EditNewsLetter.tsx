import { Navigate, useParams } from "react-router";
import useFetch from "../hooks/useFetch";
import { NewsletterEditor } from "../components/NewsletterEditor";
import { Loading } from "../components/Loading";
import type { NewsLetter } from "./Newsletters";

export function EditNewsLetter() {
  const { letterId } = useParams();
  const { data, loading, error } = useFetch<{ letter: NewsLetter }>(
    `/api/newsletter/get/${letterId}`,
    {
      credentials: "include",
    },
  );

  if (error) {
    return (
      <Navigate
        to="/error"
        state={{
          title: "Couldn't open that newsletter",
          message: "It may not exist.",
        }}
        replace
      />
    );
  }
  if (loading || !data?.letter)
    return <Loading label="Opening the newsletter..." />;

  return <NewsletterEditor key={data.letter.id} letter={data.letter} />;
}
