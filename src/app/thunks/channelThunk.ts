import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../store/store.ts";
import { api } from "../../api/AxiosInstance.ts";
import { getApiErrorMessage } from "../../utility/axiosError.ts";


interface ChannelVideoOwner {
    _id: string;
    username: string;
    fullName: string;
    avatar: string;
  }
  
  interface ChannelVideo {
    _id: string;
    videoFile: string;
    thumbnail: string;
    owner: ChannelVideoOwner;
    title: string;
    description: string;
    duration: number;
    views: number;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
    __v: number;
  }
  
  interface ChannelVideosData {
    allVideos: ChannelVideo[];
    allVideoCount: number;
    page: number;
    limit: number;
  }
  
  interface GetChannelVideosResponse {
    statusCode: number;
    data: ChannelVideosData;
    message: string;
    success: number;
  }

  interface channelPostsType{
    statusCode: number,
    data:{
        _id: string,
        content: string,
        createdAt: string,
        likeCount: number,
        isLiked: boolean,
        avatar: string,
        username: string,
        owner:{
            _id:string
        }
        }[],
    message: string,
    success: number
}

export const getChannelDetails = createAsyncThunk(
    "channel/channelDetails",
    async({userId,username}:{userId?:string|unknown,username?:string|unknown},{getState,rejectWithValue})=>{
        try {
            const state = getState() as RootState;
            const token = state.user.accessToken;

            let finalUserId = userId
            let userDetails

            if(!finalUserId && username){

            const channelUser = await api.get(`/users/c/${username}`,
            {
                withCredentials:true,
                headers:{
                    Authorization:`Bearer ${token}`
                }
            })


            const channelUserDetails = channelUser.data.data
            finalUserId = channelUserDetails._id;
            userDetails = channelUserDetails
           }

           if (!finalUserId) {
            throw new Error("No userId or username provided");
          }

            // const userPlaylists = await api.get(`/playlist/user/${finalUserId}`,
            // {  withCredentials:true,
            //     headers:{
            //         Authorization:`Bearer ${token}`
            //     }
            // })

            return {
                channelUserDetails:userDetails,
                // userPlaylist:userPlaylists.data.data
            }

        } catch (err) {
            const customError = getApiErrorMessage(err)
            return rejectWithValue(customError||"failed to fetch Account Data")
        }
    }
)

export const getChannelPlaylist = createAsyncThunk(
    "channel/channelPlaylists",
    async({userId}:{userId:string},{getState,rejectWithValue})=>{
        try {
            const state = getState() as RootState;
            const token = state.user.accessToken;
            const userPlaylists = await api.get(`/playlist/user/${userId}`,
            {  withCredentials:true,
                headers:{
                    Authorization:`Bearer ${token}`
                }
            })
            if(userPlaylists.status===200) return {userPlaylist:userPlaylists.data.data}

        } catch (error) {
            const customError = getApiErrorMessage(error)
            return rejectWithValue(customError||"failed to fetch Account playlist")   
        }
    })

export const getChannelVideos = createAsyncThunk(
    "channel/channelVideos",
    async({pageNum,userId}:{pageNum:number,userId:string},{rejectWithValue})=>{
        try {
            const req = await api.get<GetChannelVideosResponse>(`/videos/channel?page=${pageNum}&userId=${userId}`)
            return req.data;
        } catch (error) {
            const customError = getApiErrorMessage(error)
            return rejectWithValue(customError||"failed to fetch channel videos")
        }
    }
)

export const getChannelPosts = createAsyncThunk(
    "channel/channelPosts",
    async({userId}:{userId:string},{rejectWithValue})=>{
        try {
            const req = await api.get<channelPostsType>(`/tweets/user/${userId}`)
            return req.data;
        } catch (error) {
            const customError = getApiErrorMessage(error)
            return rejectWithValue(customError||"failed to fetch channel videos")
        }
    }
)