import DashboardLayout from "@/components/layout/DashboardLayout";

const Dashboard = () => {
  return (
    <DashboardLayout>
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Welcome to your dashboard</p>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
