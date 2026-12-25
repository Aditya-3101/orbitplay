import React, { memo, useState } from 'react'
import { getVideoDuration } from '../../utility/videoDuration.ts';
import { timeAgo } from '../../utility/timeStamp.ts';
import { EllipsisVertical, Eye, EyeClosed, Pencil, Trash, VideoOff } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store/store.ts';
import { useNavigate } from 'react-router-dom';
import type { VideoType } from "../../types/video.ts";
import { convertImageExtension } from '../../utility/covertImageFormat.ts';

interface VideoCardProps {
    data: VideoType;

    onDelete?: (
        e: React.MouseEvent,
        arg: VideoType
    ) => void | Promise<void>;

    onTogglePublish?: (
        e: React.MouseEvent<HTMLButtonElement>,
        video: VideoType
    ) => void | Promise<void>;

    onEdit?:(
        e:React.MouseEvent<HTMLButtonElement>,
        meta:VideoType
    ) => void | Promise<void>;

    index: number;
}


export const VideoCard_v2 = memo(({data:par,onDelete,onTogglePublish,onEdit,index}:VideoCardProps):React.JSX.Element => {
    const user = useSelector((state:RootState)=>state.user.userTemp)
    const navigate = useNavigate()
    const [options,setOptions]=useState<boolean>(false)
    const userLocation = window.location.pathname==="/history" ? "invalid": window.location.pathname==="/Liked-videos"?"invalid": window.location.pathname==="/videos/search"?"invalid":"valid"

    function toggleOptions(e: React.MouseEvent):void{
        e.preventDefault()
        e.stopPropagation()
        setOptions(!options)
    }

    function navigateToChannel(e:React.SyntheticEvent,arg:string):void{
        e.preventDefault();
        navigate(`/channel/${arg}`)
    }
    

  return (
    <div>
        <div data-testid="video-card-v2" className='grid grid-cols-[40%_60%] grid-rows-[7rem] md:grid-rows-[10rem] lg:grid-rows-[12rem] md:grid-cols-[40%_60%] lg:grid-cols-[35%_65%] xl:grid-cols-[30%_70%] my-4 relative overflow-hidden'>
            <section className='relative flex justify-center items-center'>
                {par!.thumbnail!==undefined?<img 
                src={convertImageExtension(par?.thumbnail,640)}
                srcSet={`
                    ${convertImageExtension(par?.thumbnail, 320)} 320w,
                    ${convertImageExtension(par?.thumbnail, 480)} 480w,
                    ${convertImageExtension(par?.thumbnail, 640)} 640w,
                    ${convertImageExtension(par?.thumbnail, 960)} 960w
                `}
                sizes="(max-width: 640px) 40vw,
                35vw
                "
                className='w-full h-full aspect-video object-cover block' 
                loading={index<6?'eager':'lazy'} 
                fetchPriority={index<4?'high':'auto'} alt={par.title} />:
                <VideoOff color='rgb(140,140,140)' size={56} />}
            
                {par?.duration&&<p className='absolute right-0 bottom-0 px-1 bg-[rgba(0,0,0,0.5)] text-slate-100 text-sm font-roboto'>{getVideoDuration(par.duration)}</p>}
            </section>
            <section className='grid grid-rows-[35%_65%] md:grid-rows-[40%_60%] min-w-0 w-full aspect-video h-full overflow-hidden px-4'>
                <div className='text-slate-50 font-roboto w-full grid grid-cols-[85%_15%] md:grid-cols-[80%_20%] justify-center items-start'>
                    <p data-testid="video-result-title" className='text-base md:text-xl lg:text-2xl overflow-hidden wrap-break-word line-clamp-1 md:line-clamp-2'>{par.title?par.title:'Video is no longer available'}</p>
                    {((userLocation==="valid")&&(user?._id===par.owner._id))&&<div className='relative flex justify-end md:justify-center'>
                    <button 
                    type="button"
                    onClick={toggleOptions} 
                    className="relative"
                    >
                        <EllipsisVertical color="rgba(240,240,240)" className='cursor-pointer w-4 h-4 lg:w-5 lg:h-5 z-10'/>
                    </button>
                        {options===true&&
                        <section className='absolute top-[110%] right-[50%] bg-[rgb(20,20,20)] border border-gray-600 flex flex-col items-start  z-20'>
                        <button className='flex items-center gap-2 border-b border-gray-400 p-1 cursor-pointer text-xs md:text-base hover:bg-[#444]' role="button" onClick={(e)=>onTogglePublish?.(e,par)}>
                            {!par.isPublished?<Eye className='w-3 lg:w-4 h-[12x] lg:h-4 ' />:<EyeClosed className='w-3 lg:w-4 h-[12x] lg:h-4 ' />}
                            Visibility</button>
                         <button onClick={(e)=>onEdit?.(e,par)} className='w-full flex items-center gap-2 p-1 cursor-pointer border-b border-gray-400 text-xs md:text-base hover:bg-[#444]'>
                            <Pencil className='w-3 h-3 lg:w-4 lg:h-4' />Edit</button>
                        <p onClick={(e)=>onDelete?.(e,par)} className='w-full flex items-center gap-2 p-1 cursor-pointer text-xs md:text-base hover:bg-[#444]'>
                            <Trash className='w-3 h-3 lg:w-4 lg:h-4' />Delete</p>
                        </section>}
                    </div>}
                    </div>
                    <div className='flex flex-col gap-2'>   
                {par.createdAt&&<p className=' text-slate-400 text-[12px] md:text-sm font-roboto w-[80%] '>{par.views} views • {timeAgo(par.createdAt)}</p>}
                <p className=' text-slate-400 text-[12px] md:text-sm font-roboto w-[80%] line-clamp-1 wrap-break-word'>{par.description}</p>
                <div className='flex items-center gap-2'>
                    <div aria-label='navigate to channel' onClick={(e)=>navigateToChannel(e,par.owner.username)}>
                        {par.owner?.avatar!==undefined&&<img src={convertImageExtension(par.owner.avatar,320)} className='aspect-square object-cover w-[1rem] md:w-[2rem] rounded-full' />}</div>
                    {par.owner?.fullName!==undefined&&<div aria-label='navigate to channel' onClick={(e)=>navigateToChannel(e,par.owner.username)} className='text-slate-500 text-xs md:text-sm font-roboto'>{par.owner.fullName}</div>}
                </div>
                </div>
            </section>
        </div>
    </div>
  )
})


