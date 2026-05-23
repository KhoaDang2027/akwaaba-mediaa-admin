"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, Users } from "lucide-react";
import PlansPage from "./plans/page";
import UserSubscriptionsPage from "./user-subscriptions/page";

export default function SubscriptionsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Subscription Management</h1>
        <p className="mt-0.5 text-sm text-slate-500">Manage pricing plans and monitor user subscriptions</p>
      </div>

      <Tabs defaultValue="plans" className="w-full">
        <TabsList className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
          <TabsTrigger
            value="plans"
            className="flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium text-slate-600 transition
                       data-[state=active]:bg-white data-[state=active]:text-indigo-700 data-[state=active]:shadow-sm"
          >
            <CreditCard size={14} /> Plans
          </TabsTrigger>
          <TabsTrigger
            value="users"
            className="flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium text-slate-600 transition
                       data-[state=active]:bg-white data-[state=active]:text-indigo-700 data-[state=active]:shadow-sm"
          >
            <Users size={14} /> User Subscriptions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="plans" className="mt-4">
          <PlansPage />
        </TabsContent>
        <TabsContent value="users" className="mt-4">
          <UserSubscriptionsPage />
        </TabsContent>
      </Tabs>
    </div>
  );
}
