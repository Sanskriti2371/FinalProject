import { useState, useEffect , useCallback } from "react";
import { toast } from "sonner";
import  type {TemplateFolder, TemplateItem} from "@/modules/playground/lib/pathtojson";
import { getPlaygroundById } from "../actions";
import { SaveUpdatedCode } from "../actions";

interface PLaygroundData {
id:string;
title?:string;
 [key:string]: any;
}

interface UsePlaygroundReturn {
     playgroundData: PLaygroundData | null;
     templateData: TemplateFolder | null;
     isLoading: boolean;
     error: string | null;
     loadPlayground: () => Promise<void>;
     saveTemplateData: (data: TemplateFolder) => Promise<void>;
}

export const usePlayground = (id:string) : UsePlaygroundReturn =>{
    const [playgroundData, setPlaygroundData] = useState<PLaygroundData | null>(null);
    const [templateData, setTemplateData] = useState<TemplateFolder | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const loadPlayground = useCallback(async () => {
        if(!id ) return;
        try{

        setIsLoading(true);
        setError(null);

        const data = await getPlaygroundById(id);
        
        setPlaygroundData(data);
        const rawContent = data?.templateFiles?.[0]?.content;

        if( typeof rawContent === "string"){
           const parsedContent = JSON.parse(rawContent) ;
           setTemplateData(parsedContent);
           toast.success("Playground loaded successfully");
        }
        const res = await fetch(`/api/template/${id}`);

        if(!res.ok){
            throw new Error(`Failed to fetch template data : ${res.status}`);
        }
        const templateRes = await res.json();

       if(templateRes.templateJson && Array.isArray(templateRes.templateJson)){
        
        setTemplateData({
            folderName: "Root",
            items: templateRes.templateJson as TemplateItem[]
        });
       } else {
        setTemplateData( templateRes.templateJson ||{
            folderName: "Root",
            items: [],
        });
       }
        } catch(error){
          console.error("Error loading playground:", error);
          setError("Failed to load playground data");
          toast.error("Failed to load playground data");
        }
        finally{
            setIsLoading(false);
        }
        
    }, [id]);


    const saveTemplateData = useCallback(async (data: TemplateFolder) => {
       try{
         await SaveUpdatedCode(id, data);
           setTemplateData(data);
            toast.success("Template data saved successfully");
       }catch(error){
        console.error("Error saving template data:", error);
        toast.error("Failed to save template data");
        throw error;
       }
    },[id]
    )

    useEffect(()=>{
        loadPlayground();
    },[loadPlayground]);


    return {
        playgroundData,
        templateData,
        isLoading,  
        error,
        loadPlayground,
        saveTemplateData
    };
};