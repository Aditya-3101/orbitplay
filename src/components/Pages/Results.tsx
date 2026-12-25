import React,{useCallback, useEffect, useRef, useState} from 'react'
import { useSearchParams,Link} from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { VideoCard_v2 } from '../Main/VideoCard_v2.tsx'
import {messageModal} from "../../app/slices/toggleSlice.ts"
import { api } from '../../api/AxiosInstance.ts'
import VideoCard_v2_skeleton from '../Main/VideoCard_v2_skeleton.tsx'
import { useIntersectionObserver } from '../../hooks/useIntersectionObserver.tsx'
import { emptyArr } from '../../utility/emptyArrays.ts'
import type { VideoType } from "../../types/video.ts";
import no_results from '../../assets/no_results.svg';
import axios from 'axios'


interface searchResultsInterface {
    statusCode:number,
    data:{
        allVideoCount:number,
        allVideos:VideoType[],
        limit:number,
        page:number
    },
    message:string,
    success:number
}

const Results = ():React.JSX.Element => {

    const [searchParams, setSearchParams] = useSearchParams()
    const [queryResults,setQueryResults] = useState<VideoType[]>([])
    const [loading,setLoading] = useState<boolean>(false)
    const videoContainerRef = useRef<HTMLDivElement>(null)
    const [page,setPage] = useState<number>(1);
    const [hasMore,setHasmore]=useState<boolean>(false)
    const dispatch = useDispatch();
    const pageCallback = useCallback(()=>{
        if(!loading&&hasMore){
          setPage(prev=>prev+1)
        }
    },[loading,hasMore]);
    const previousQuery = useRef<string | null>(null);


    useIntersectionObserver(videoContainerRef,pageCallback)

    const query = searchParams.get('q')

    

    useEffect(()=>{
        const abortController = new AbortController();

        if (previousQuery.current !== query) {
            previousQuery.current = query;
            setQueryResults([]);
            setHasmore(false);
            
            if (page !== 1) {
                setPage(1);
                return;
            }
        }
        
        if (!query) {
            return;
        }

        async function fetchSearchResult(page:number,params:string,controller:AbortController):Promise<void> {
            setLoading(true)
            try {
                const req = await api.get<searchResultsInterface>(`/videos?query=${encodeURIComponent(params)}&page=${page}`,
                {
                withCredentials:true,
                signal:controller.signal
            })

            if(req.status===200) {
                const newResults = req.data.data.allVideos;
                setQueryResults((prev)=>{
                    const existingIds = new Set(prev.map(v => v._id));
                    const filtered = newResults.filter(v => !existingIds.has(v._id));
                    return [...prev, ...filtered];
                });
                setLoading(false)
                console.log("API got hit in results page")
                setHasmore((req.data.data.limit*req.data.data.page)<req.data.data.allVideoCount)
            }

        } catch (error:unknown) {
            if (!axios.isCancel(error)) {
                dispatch(messageModal("Something went wrong while fetching results"));
            }
        }finally{
            if (!abortController.signal.aborted) {
                setLoading(false);
            }
        }
    }  

        if (query!==null) {
            fetchSearchResult(page,query,abortController)
        }
        return() => {
            abortController.abort()
            //setPage(1);
            //setQueryResults([]);
        }
    },[query, page, dispatch])


  return (
    <div className='bg-[rgba(0,0,0,0.9)] flex flex-col gap-4 justify-center items-center'>
        <section className='w-[96%]'>
            <p className='font-roboto text-slate-200 py-2'>Results for : {query}</p>
            {(queryResults)&&queryResults.map((par,index)=>{
            return<Link to={`/v/${par._id}`} key={par._id}>
                <VideoCard_v2 data={par} index={index} />
            </Link>
            })}
            {(loading)&&(emptyArr.map((par)=>{
                    return<VideoCard_v2_skeleton key={par.id} />
                }))}
        <div ref={videoContainerRef} className='w-full h-[30px]'/>
        </section>
        <section className='w-[90%]'>
            {!loading&&queryResults.length===0&&<div className='flex flex-col items-center justify-center font-roboto text-gray-300 h-[10rem] md:h-[20rem]'>
                <img src={no_results} className="object-cover w-40 md:w-60" />
                No Videos found
                </div>}
        </section>
    </div>
  )
}

export default Results;