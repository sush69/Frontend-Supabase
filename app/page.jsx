import AddProductForm from "@/components/AddProductForm";
import AuthButton from "@/components/AuthButton";
import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/server";
import { Bell, LogIn, Rabbit, Shield, TrendingDown } from "lucide-react";
import Image from "next/image";
import { getProducts } from "./actions";
import ProductCard from "@/components/ProductCard";

export default async function Home() {
  //  this for when we need to make signou according to documentation
  const supabase = await createClient();
  // for taking out user info taing user data in data object
  const {
    data: { user },
  } = await supabase.auth.getUser();


  // get products in server method for fetching data
  const products =user?await getProducts() :[];

  const FEATURES = [
    {
      icon: Rabbit,
      title: "Lightning Fast",
      description:
        "Deal Drop extracts prices in seconds, handling JavaScript and dynamic content",
    },
    {
      icon: Shield,
      title: "Always Reliable",
      description:
        "Works across all major e-commerce sites with built-in anti-bot protection",
    },
    {
      icon: Bell,
      title: "Smart Alerts",
      description: "Get notified instantly when prices drop below your target",
    },
  ];

  return (
    <main className="min-h-screen bg-linear-to-br from-orange-50 vai-white to-orange-50 ">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200  sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          {/* addinglogo */}
          <div className="flex items-center gap-3">
            <Image
              src={"/deal-drop-logo.png"}
              alt="Deal Drop Logo"
              width={600}
              height={200}
              className="h-10 w-auto"
            />
          </div>
          {/* auth button */}
          <AuthButton user={user} />
        </div>
        {/* hero section */}
      </header>
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-6 py-2 rounded-full text-sm font-medium mb-6">
            Made By Sushant
          </div>
          <h2 className="text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            {" "}
            Never Miss a Price Drop{" "}
          </h2>
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Track Prices from any E-commerce site. Get instant alerts When Price
            Drop. Save money effortlessly.
          </p>
          {/* rendering form ofr link */}
          <AddProductForm user={user} />

          {/* rendering features*/}
          {products.length === 0 && (
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="bg-white p-6 rounded-xl border border-gray-200"
                >
                  {/* rendering all */}
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <Icon className="w-6 h-6 text-orange-500" />
                  </div>
                  {/* rendering title and description */}
                  <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                  <p className="text-sm text-gray-600">{description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
{/* rendering user history products*/}
{
  user&&products.length>0&&(
  <section className="max-w-7xl mx-auto px-4 pb-20">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-2xl font-bold text-gray-900">Your tracked products</h3>
      <span className="text-sm text-gray-500">
        {products.length} {products.length===1?"product":"products"}
      </span>
    </div>
    {/* main div to render produt */}
    <div className="grid gap-6 md:grid-cols-2 items-start">
        {
          products.map((product)=>(
            <ProductCard key={product.id} product={product}/>
          ))
        }
    </div>

  </section>
  )}


      {user && products.length === 0 && (
        <section className="max-w-2xl mx-auto px-4 pb-20 text-center">
          <div className="bg-white rounded-x1 border-2 border-dashed border-gray-300 p-12">
            <TrendingDown className="w-16 h-16 a text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No products yet
            </h3>
            <p className="text-gray-600">
              Add your first product above to start tracking prices!
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
