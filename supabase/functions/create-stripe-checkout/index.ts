// Supabase Edge Function: create-stripe-checkout
// Deploy with: supabase functions deploy create-stripe-checkout
// Set secret:  supabase secrets set STRIPE_SECRET_KEY=sk_test_...

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Missing STRIPE_SECRET_KEY secret.");
    }
    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    const { order_code, table_code, items, tax_inr, success_url, cancel_url } = await req.json();

    const line_items = (items || []).map((it: { name: string; price: number; qty: number }) => ({
      price_data: {
        currency: "inr",
        product_data: { name: `${it.name} (Table ${table_code})` },
        unit_amount: Math.round(it.price * 100), // paise
      },
      quantity: it.qty,
    }));

    if (tax_inr && tax_inr > 0) {
      line_items.push({
        price_data: {
          currency: "inr",
          product_data: { name: "GST (5%)" },
          unit_amount: Math.round(tax_inr * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      client_reference_id: order_code,
      metadata: { order_code, table_code },
      line_items,
      success_url: `${success_url}?payment=success&order=${encodeURIComponent(order_code)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${cancel_url}?payment=cancelled&order=${encodeURIComponent(order_code)}`,
    });

    return new Response(JSON.stringify({ sessionId: session.id, url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
