import { NextResponse, type NextRequest } from "next/server";
import { listProducts } from "@/lib/workflow/store";
import { requireUser } from "@/lib/workflow/server-auth";
import { maskEmail, maskPhone, maskText } from "@/lib/workflow/mask";

export async function GET(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const products = listProducts();

  const canReadPii =
    auth.user.roles.includes("admin") || auth.user.roles.includes("pii:read");

  const sanitized = products.map((p) => {
    if (canReadPii) return p;

    return {
      ...p,
      customerName: maskText(p.customerName),
      customerEmail: maskEmail(p.customerEmail),
      customerPhone: maskPhone(p.customerPhone),
      shippingAddress: maskText(p.shippingAddress),
    };
  });

  return NextResponse.json({ products: sanitized });
}
