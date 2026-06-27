import DashboardLayout from "@/components/layout/DashboardLayout";
import ApiTesterSection from "@/components/settings/ApiTesterSection";

const AdminApiTester = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            API Tester
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Admin-only tool to test the public API endpoint with any API key.
          </p>
        </div>
        <ApiTesterSection />
      </div>
    </DashboardLayout>
  );
};

export default AdminApiTester;
