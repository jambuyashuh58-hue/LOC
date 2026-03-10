import BusinessForm from "@/components/admin/BusinessForm";

export const metadata = { title: "New Business | LocalBiz Builder" };

export default function NewBusinessPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Create New Business</h1>
      <BusinessForm />
    </div>
  );
}
