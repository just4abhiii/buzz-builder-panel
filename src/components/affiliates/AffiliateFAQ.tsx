import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

interface AffiliateFAQProps {
  commissionRate?: number;
  minimumPayout?: number;
}

const AffiliateFAQ = ({ commissionRate = 10, minimumPayout = 10 }: AffiliateFAQProps) => {
  const faqItems = [
    {
      question: "How do I earn commissions?",
      answer: `Share your unique referral link with friends and followers. When they sign up using your link and place orders, you earn ${commissionRate}% of every order they make. The commission is calculated automatically and added to your earnings balance.`,
    },
    {
      question: "When will I receive payments?",
      answer: `You can request a payout once your available earnings reach the minimum payout threshold of $${minimumPayout.toFixed(2)}. Payout requests are typically processed within 3-5 business days. You'll receive a notification when your payment has been sent.`,
    },
    {
      question: "What is the minimum payout?",
      answer: `The minimum payout amount is $${minimumPayout.toFixed(2)} USD. Once your available earnings reach this threshold, you can request a withdrawal using your preferred payment method.`,
    },
    {
      question: "How are commissions calculated?",
      answer: `Commissions are calculated as ${commissionRate}% of each order's total value placed by users you referred. The current commission rate is displayed at the top of this page. Commissions are credited to your account once the order is processed.`,
    },
    {
      question: "Is there a limit to how much I can earn?",
      answer: "No, there's no limit! You earn lifetime commissions on all orders placed by users you refer. The more active referrals you have, the more you earn. Keep sharing your link to maximize your earnings.",
    },
    {
      question: "What payment methods are supported?",
      answer: "We support multiple payment methods including UPI, Bank Transfer, and cryptocurrency (USDT). You can select your preferred method when requesting a payout.",
    },
  ];

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-display">
          <HelpCircle className="w-5 h-5 text-primary" />
          Frequently Asked Questions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="border-border/50">
              <AccordionTrigger className="text-left text-sm md:text-base hover:text-primary transition-colors">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
};

export default AffiliateFAQ;
