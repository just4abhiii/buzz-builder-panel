import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { BRAND_NAME } from "@/lib/brand";
import { RotateCcw, CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";

const Refund = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <RotateCcw className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground">
                Refund & Cancellation Policy
              </h1>
            </div>
            <p className="text-muted-foreground mb-8">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>

            <div className="prose prose-lg max-w-none">
              <div className="space-y-8">
                {/* Overview */}
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">Overview</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    At {BRAND_NAME}, we strive to provide the best possible service to our customers. 
                    This Refund and Cancellation Policy outlines the terms and conditions for refunds 
                    and order cancellations. As we provide digital services, please read this policy 
                    carefully before making a purchase.
                  </p>
                </section>

                {/* Eligible for Refund */}
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <h2 className="text-xl font-semibold text-foreground">Eligible for Refund</h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    You may be eligible for a refund in the following situations:
                  </p>
                  <ul className="text-muted-foreground space-y-3">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-success mt-1 shrink-0" />
                      <span><strong>Non-Delivery:</strong> If your order has not started within 72 hours and shows no progress</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-success mt-1 shrink-0" />
                      <span><strong>Partial Delivery:</strong> If the order is partially completed and stuck for more than 48 hours</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-success mt-1 shrink-0" />
                      <span><strong>Wrong Service:</strong> If you received a different service than what was ordered (with proof)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-success mt-1 shrink-0" />
                      <span><strong>Duplicate Orders:</strong> If you accidentally placed the same order twice</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-success mt-1 shrink-0" />
                      <span><strong>Service Cancellation:</strong> If we cancel a service from our platform before your order is processed</span>
                    </li>
                  </ul>
                </section>

                {/* Not Eligible for Refund */}
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <XCircle className="w-5 h-5 text-destructive" />
                    <h2 className="text-xl font-semibold text-foreground">Not Eligible for Refund</h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Refunds will not be provided in the following cases:
                  </p>
                  <ul className="text-muted-foreground space-y-3">
                    <li className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-destructive mt-1 shrink-0" />
                      <span><strong>Completed Orders:</strong> Once an order is marked as completed, no refund is available</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-destructive mt-1 shrink-0" />
                      <span><strong>Account Changes:</strong> If you change your username, make your account private, or delete content during order processing</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-destructive mt-1 shrink-0" />
                      <span><strong>Wrong Link:</strong> If you provided an incorrect link or invalid URL</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-destructive mt-1 shrink-0" />
                      <span><strong>Platform Issues:</strong> If the social media platform removes followers/likes (drops are natural and expected)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-destructive mt-1 shrink-0" />
                      <span><strong>Terms Violation:</strong> If your account is suspended or banned due to your actions</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-destructive mt-1 shrink-0" />
                      <span><strong>Wallet Balance:</strong> Deposited funds to your wallet are non-refundable once added</span>
                    </li>
                  </ul>
                </section>

                {/* Cancellation Policy */}
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-warning" />
                    <h2 className="text-xl font-semibold text-foreground">Order Cancellation</h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Order cancellation is subject to the following conditions:
                  </p>
                  <ul className="text-muted-foreground space-y-3">
                    <li className="flex items-start gap-2">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0">1</span>
                      <span>Orders can only be cancelled if they have not started processing</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0">2</span>
                      <span>Once an order is "In Progress" or "Processing", it cannot be cancelled</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0">3</span>
                      <span>To request cancellation, contact our support team immediately after placing the order</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold shrink-0">4</span>
                      <span>Cancelled order amounts will be credited back to your wallet balance</span>
                    </li>
                  </ul>
                </section>

                {/* Refund Process */}
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-accent" />
                    <h2 className="text-xl font-semibold text-foreground">Refund Process</h2>
                  </div>
                  <div className="text-muted-foreground space-y-4">
                    <p className="leading-relaxed">
                      To request a refund, please follow these steps:
                    </p>
                    <ol className="space-y-3">
                      <li className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0">1</span>
                        <span>Log in to your account and go to the <Link to="/dashboard/support" className="text-primary hover:underline">Support</Link> section</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0">2</span>
                        <span>Create a new support ticket with subject "Refund Request"</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0">3</span>
                        <span>Include your Order ID and detailed reason for the refund</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0">4</span>
                        <span>Our team will review your request within 24-48 hours</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold shrink-0">5</span>
                        <span>Approved refunds will be credited to your wallet balance within 24 hours</span>
                      </li>
                    </ol>
                  </div>
                </section>

                {/* Refund Timeline */}
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">Refund Timeline</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-muted-foreground">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 font-semibold text-foreground">Refund Type</th>
                          <th className="text-left py-3 px-4 font-semibold text-foreground">Processing Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-border/50">
                          <td className="py-3 px-4">Wallet Credit</td>
                          <td className="py-3 px-4">Within 24 hours</td>
                        </tr>
                        <tr className="border-b border-border/50">
                          <td className="py-3 px-4">Partial Refund</td>
                          <td className="py-3 px-4">24-48 hours</td>
                        </tr>
                        <tr className="border-b border-border/50">
                          <td className="py-3 px-4">Full Refund (to original payment method)</td>
                          <td className="py-3 px-4">5-7 business days</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Contact */}
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">Contact Us</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    If you have any questions about our Refund and Cancellation Policy, please contact us through our 
                    <Link to="/dashboard/support" className="text-primary hover:underline mx-1">support page</Link>
                    or email us at support@{BRAND_NAME.toLowerCase().replace(' ', '')}.store. Our team is available 
                    24/7 to assist you.
                  </p>
                </section>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Refund;
