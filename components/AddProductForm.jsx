"use client";
import React, { useState } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button';
import { Loader2 } from 'lucide-react';
import { loadGetInitialProps } from 'next/dist/shared/lib/utils';
import { AuthModal } from './AuthModal';
import { addProduct } from '@/app/actions';
import { toast } from 'sonner';

const AddProductForm = ({user}) => {
    const [url,setUrl]=useState("");
    const[loading,setLoading]=useState(false);
    const[showAuthModal,setShowAuthModal]=useState(false);

    const handleSubmit= async(e)=>{
           e.preventDefault();
          // if user is not logged in
          if(!user){
              setShowAuthModal(true);
              return;
          }

          setLoading(true);
          try{
          const formData = new FormData();
          formData.append("url",url);

          const result=await addProduct(formData);

          if(result.error){
            toast.error(result.error);
          }
          else{
            // may get error messages
            toast.success(result.message|| "product tracked successfully");
            setUrl("");
          }
        }catch(error){
                  toast.error("Something went wrong. Please try again.");
                   console.error(error);
        }
        finally{
          setLoading(false);
        }
    };

  return (
    <>
    <form onSubmit={handleSubmit} className='w-full max-w-2xl mx-auto'>
    <div className='flex flex-col sm:flex-row gap-2'>
    <Input
      type="url"
      value={url}
      onChange={(e)=>setUrl(e.target.value)}
      placeholder="paste product URL (Amazon,Walmart,etc.)"
      className="h-12 text-base"
      required
      disabled={loading}
    />

    <Button 
    className="bg-orange-500 hover:bg-orange-600 h-10 sm:h-12 px-8"
    type="submit"
    disabled={loading}
    size={"lg"}
    >
        {
            loading?(
                <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin'/>
                    Adding...
                </>
            ):(
                "Track Price"
            )
        }
    </Button>
    
    </div>
    </form>
    {/* authentication modal */}
    <AuthModal
      isOpen={showAuthModal}
      onClose={()=>setShowAuthModal(false)}
    />
    </>
  )
}

export default AddProductForm