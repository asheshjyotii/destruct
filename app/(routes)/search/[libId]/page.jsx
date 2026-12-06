"use client";

import { useParams } from "next/navigation";
import DisplayResult from "./_components/DisplayResult";

export default function SearchQueryResult() {
  const { libId } = useParams();
  return <DisplayResult key={libId} libId={libId} />;
}
