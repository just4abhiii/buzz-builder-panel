import { CheckCircle2, ExternalLink, Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface OrderSuccessData {
  orderId: string;
  orderNumber: number;
  serviceName: string;
  link: string;
  quantity: number;
  charge: number;
  balanceAfter: number;
}

interface OrderSuccessCardProps {
  data: OrderSuccessData;
  onDismiss: () => void;
  formatCurrency: (amount: number) => string;
}

const OrderSuccessCard = ({ data, onDismiss, formatCurrency }: OrderSuccessCardProps) => {
  const navigate = useNavigate();

  const copyOrderId = () => {
    navigator.clipboard.writeText(data.orderNumber.toString());
    toast.success("Order ID copied!");
  };

  const truncateLink = (url: string, maxLen = 40) => {
    if (url.length <= maxLen) return url;
    return url.substring(0, maxLen) + "...";
  };

  return (
    <div className={cn(
      "rounded-2xl overflow-hidden shadow-xl border-2 border-success/30",
      "bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider">Order Created:</p>
            <p className="text-white text-lg sm:text-xl font-bold tracking-tight">SUCCESSFULLY</p>
          </div>
        </div>
        
        <div className="text-right flex items-start gap-2">
          <div>
            <p className="text-white/70 text-[10px] uppercase tracking-wide">Order ID</p>
            <button 
              onClick={copyOrderId}
              className="flex items-center gap-1.5 text-white font-bold text-lg hover:text-white/90 transition-colors"
            >
              {data.orderNumber}
              <Copy className="w-3.5 h-3.5 text-white/70" />
            </button>
          </div>
          <button 
            onClick={onDismiss}
            className="p-1 rounded-full hover:bg-white/20 transition-colors text-white/70 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="bg-white/10 backdrop-blur-sm px-4 sm:px-5 py-4 space-y-2.5">
        <div className="flex items-start gap-2">
          <span className="text-white/70 text-sm min-w-[70px]">Service:</span>
          <span className="text-white font-medium text-sm leading-snug">{data.serviceName}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-white/70 text-sm min-w-[70px]">Link:</span>
          <a 
            href={data.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-white font-medium text-sm hover:underline flex items-center gap-1 truncate"
          >
            {truncateLink(data.link)}
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-white/70 text-sm min-w-[70px]">Quantity:</span>
          <span className="text-white font-bold text-sm">{data.quantity.toLocaleString()}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-white/70 text-sm min-w-[70px]">Charge:</span>
          <span className="text-white font-bold text-sm">{formatCurrency(data.charge)}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-white/70 text-sm min-w-[70px]">Balance:</span>
          <span className="text-white font-bold text-sm">{formatCurrency(data.balanceAfter)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 p-4 bg-white/5 border-t border-white/10">
        <Button
          onClick={onDismiss}
          className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 h-11 font-semibold"
        >
          🚀 Place Another Order
        </Button>
        <Button
          onClick={() => navigate("/orders")}
          variant="outline"
          className="flex-1 bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white h-11 font-semibold"
        >
          📋 View Orders
        </Button>
      </div>
    </div>
  );
};

export default OrderSuccessCard;
