import { CourseDetailClient } from "./course-detail-client";

export default async function CourseDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  return <CourseDetailClient slug={params.slug} />;
}
