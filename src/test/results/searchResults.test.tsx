import {render,screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event';
import {Header} from '../../components/Header/Header.tsx';
import {describe,it,expect,vi,beforeEach} from 'vitest';
import { Provider } from 'react-redux';
import { store } from '../../app/store/store.ts';
import { MemoryRouter ,Routes,Route ,useLocation} from 'react-router-dom';
import { api } from '../../api/AxiosInstance.ts';
import Results from '../../components/Pages/Results.tsx';

vi.mock("../../api/AxiosInstance.ts")

const mockResponse ={
    status: 200,
    data:{data: {
                            allVideos: [
                                {
                                    "_id": "69e0e92f4178d9ea0a2eea48",
                                    "videoFile": "http://res.cloudinary.com/dzdu2gw3u/video/upload/v1776347436/onf7pcupeiwk0voihlix.mp4",
                                    "thumbnail": "http://res.cloudinary.com/dzdu2gw3u/image/upload/v1776347438/yehngpjgoxw7wtn6t0me.jpg",
                                    "owner": {
                                        "_id": "69a3497b1527d3ab601c718b",
                                        "fullName": "Aadiii",
                                        "avatar": "http://res.cloudinary.com/dzdu2gw3u/image/upload/v1791741102/gkicenvwhtdb2qqwlfcv.jpg"
                                    },
                                    "title": "deer meets cat",
                                    "description": "cat meets deer",
                                    "duration": 88.756825,
                                    "views": 10,
                                    "isPublished": true,
                                    "createdAt": "2026-04-16T13:50:39.894Z",
                                    "updatedAt": "2026-10-04T11:40:30.562Z",
                                    "__v": 0
                                },
                                {
                                    "_id": "69c5304e50fe76f48ded5711",
                                    "videoFile": "http://res.cloudinary.com/dzdu2gw3u/video/upload/v1774530636/fjyn5bb9gobtwofqkdhw.mp4",
                                    "thumbnail": "http://res.cloudinary.com/dzdu2gw3u/image/upload/v1774530638/uwb6uvqsin8zpmdtuzqr.webp",
                                    "owner": {
                                        "_id": "69a3497b1527d3ab601c718b",
                                        "fullName": "Aadiii",
                                        "avatar": "http://res.cloudinary.com/dzdu2gw3u/image/upload/v1791741102/gkicenvwhtdb2qqwlfcv.jpg"
                                    },
                                    "title": "pallas cat",
                                    "description": "pallas cat captured in their natural habitat",
                                    "duration": 60.103401,
                                    "views": 13,
                                    "isPublished": true,
                                    "createdAt": "2026-03-26T13:10:38.902Z",
                                    "updatedAt": "2026-11-26T15:05:12.756Z",
                                    "__v": 0
                                }
                            ],
                            allVideoCount: 2,
                            page: 1,
                            limit: 10
                        },
                        message: "videos fetched successfully",
                        success: 200
                    }
}

const mockErrorResponse ={
    status: 200,
    data:{
        data: {
            allVideos: [],
            allVideoCount: 2,
            page: 1,
            limit: 10
            },
        message: "videos fetched successfully",
        success: 200
    }
}

describe("it should render search results page",()=>{
        beforeEach(()=>{
            vi.clearAllMocks()
            vi.mocked(api.get).mockImplementation((url)=>{
            if(url==="/videos?query=cat&page=1"){
                return Promise.resolve(mockResponse)
            }else if(url==="/videos?query=qwertyuiop&page=1"){
                return Promise.resolve(mockErrorResponse)
            }
            return Promise.reject(new Error(`Unexpected URL: ${url}`));
        })
        })

    it("should navigate to results page post",async()=>{
        const user = userEvent.setup();

        const LocationDisplay = ()=>{
            const location = useLocation();

            return<div data-testid="current-route">
                {location.pathname}{location.search}
            </div>
        }

        render(<Provider store={store}>
            <MemoryRouter initialEntries={["/"]}>
            <Routes>
                <Route path="/" element={<Header/>} />
            </Routes>
            <LocationDisplay/>
            </MemoryRouter>
        </Provider>)

        const searchInput = screen.getByTestId("search-input")
        const searchBtn = screen.getByTestId("search-button")

        await user.type(searchInput,"cat")
        expect(searchInput).toHaveValue("cat");
        await user.click(searchBtn)

         expect(screen.getByTestId("current-route"))
        .toHaveTextContent("/videos/search?q=cat");

        expect(searchInput).toHaveValue('')

    })

    it("should show proper results for existing videos getting searched via search box",async()=>{
        const user = userEvent.setup();

        const LocationDisplay = () => {
            const location = useLocation();
            
            return (<div data-testid="current-route">
                {location.pathname}{location.search}
            </div>
        );
        };
        render(<Provider store={store}>
            <MemoryRouter initialEntries={["/"]}>
            <Routes>
                <Route path="/" element={<Header/>} />
                <Route path="/videos/search" element={<Results/>}/>
            </Routes>
            <LocationDisplay/>
            </MemoryRouter>
        </Provider>)

        const searchInput = screen.getByTestId("search-input")
        const searchBtn = screen.getByTestId("search-button")


        await user.type(searchInput,"cat")
        expect(searchInput).toHaveValue("cat");
        await user.click(searchBtn)
        expect(api.get).toHaveBeenCalled();
        expect(screen.getByTestId("current-route"))
        .toHaveTextContent("/videos/search?q=cat");

        const resultVideoCard = await screen.getAllByTestId("video-card-v2")
        expect(resultVideoCard).toHaveLength(2)
        expect(screen.getByText("deer meets cat")).toBeInTheDocument();
        expect(screen.getByText("pallas cat")).toBeInTheDocument();
        // const resultVideoTitle = screen.getByTestId("video-result-title")

        // expect(await screen.findAllByTestId("video-card-v2")).toBeInTheDocument()
    })

    it("should show proper result for videos that are not in library",async()=>{

        const user = userEvent.setup();

        const LocationDisplay = () =>{
            const location = useLocation();
            
            return<div data-testid="current-route">
                {location.pathname}{location.search}
            </div>
        }

        render(<Provider store={store}>
            <MemoryRouter>
                <Routes>
                    <Route path="/" element={<Header/>} />
                    <Route path="/videos/search" element={<Results/>}/>
                </Routes>
                <LocationDisplay/>
            </MemoryRouter>
        </Provider>)

        const searchInput = screen.getByTestId("search-input");
        const searchBtn=screen.getByTestId("search-button")

        await user.type(searchInput,"qwertyuiop")
        expect(searchInput).toHaveValue('qwertyuiop')
        await user.click(searchBtn)
        expect(api.get).toHaveBeenCalled();
        expect(screen.getByTestId("current-route")).toHaveTextContent("/videos/search?q=qwertyuiop")

        expect(await screen.findByText("No Videos found")).toBeInTheDocument()
    })
})