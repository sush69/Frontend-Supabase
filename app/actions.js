"use server"

import { scrapeProduct } from "@/lib/firecrawl";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";


// server action for adding products
export async function addProduct(fromData){
    const url =fromData.get("url");

    if(!url){
        return {error:"url is required"};
    }
    try{
      const supabase=await createClient();
      const{data:{user},}=await supabase.auth.getUser();

      if(!user){
        return{error:"not authenticated"};
      }
    //   scrape data with fire crawl
    const productData=await scrapeProduct(url);

    if(!productData.productName||!productData.currentPrice){
        console.log(productData,"productData");
        return{error:"could not extract product information form this url"};
    }

    const newPrice=parseFloat(productData.currentPrice);
    const currency=productData.currencycode||"USD";

    // for exsisting products
    const{data:exsistingProduct}=await supabase
    .from("products")
    .select("id, current_price")
    .eq("user_id",user.id)
    .eq("url",url)
    .single();
     
     const isUpdate=!!exsistingProduct;

    //  now upsert product or update product
    const{data:product,error}=await supabase.from("products").upsert({
            user_id: user.id,
            url,
            name: productData.productName,
            current_price: newPrice,
            currency: currency,
            image_url: productData.productImageUrl,
            updated_at: new Date().toISOString(),
    },{
        onConflict:"user_id,url",// unique constraints on user id +url
        ignoreDuplicates:false,//always updates if exsists
    }).select().single();

    if(error) throw error;

    // error handling
    const shouldAddHistory=!isUpdate||exsistingProduct.current_price !==newPrice;

              if (shouldAddHistory) {
                    await supabase.from("price_history").insert({
                    product_id: product.id,
                    price: newPrice,
                    currency: currency,
                                 });
    }
    revalidatePath("/");

    return {
        success: true,
        product,
        messages:isUpdate? "Product updated with latest price! ": "Product added successfully!",
       };
}catch(error){
    console.error("add product error:",error);
    return{error:error.message || "failed to add product"};

    }

}

// delete product function
export async function deleteProduct(productId) {
  try{
   const supabase=await createClient();

   const{error}=await supabase
   .from("products")
   .delete()
   .eq("id",productId);
   if(error) throw error;
   revalidatePath("/");
   return {success:true};

}catch(error){
     return{error:error.message};
}
}

// see [roduct function]

export async function getProducts(){
   try{
      const supabase =await createClient();
      const {data,error}=await supabase
         .from("products")
         .select("*")
         .order("created_at",{ascending:false});

         if(error) throw error;
         return data||[];

   }
   catch(error){
         console.error("get product error",error);
         return[];
   }
        
}

// price history 

export async function getPriceHistory(productId){
  try{
      const supabase =await createClient();
      const{data,error}=await supabase
         .from("price_history")
         .select("*")
         .eq("product_id",productId)
         .order("checked_at",{ascending:true});

         if(error)throw error;
         return data||[];

  }
  catch(error){
      console.error("get price history error:",error);
      return[];
  }
}

export async function signOut(){
    const supabase=await createClient();
    await supabase.auth.signOut();
    revalidatePath("/");
    redirect("/");
}
