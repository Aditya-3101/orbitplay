import { getVideoDuration } from "../utility/videoDuration.ts";
import {dateAgo, timeAgo} from '../utility/timeStamp.ts'
import {expect,describe,it} from 'vitest'


describe("convertSeconds_to_minutes",()=>{
    it("converts the seconds to minutes",()=>{
        expect(getVideoDuration(240)).toBe("04:00")
    })
})

describe("gives time passed between video post and now",()=>{
    it("modifies time format and gives how much time passed",()=>{
        expect(dateAgo("2026-04-05T06:01:20.967+00:00")).toBe("05 Apr 2026")
    })
})

describe("gives time passed between comment posted and now",()=>{
    it("modifies time format and gives how much time passed since last comment",()=>{
        expect(timeAgo("2026-08-11T18:23:47.496+00:00")).toBe("5 months ago")
    })
})