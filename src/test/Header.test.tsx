import { render,screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Header} from '../components/Header/Header.tsx';
import {describe,it,expect} from 'vitest';
import { Provider } from 'react-redux';
import { store } from '../app/store/store.ts';
import { MemoryRouter} from 'react-router-dom';

describe("it should show header on mount",()=>{

    it("it should render header on mount",async()=>{
        render(<Provider store={store}>
            <MemoryRouter>
                <Header/>
            </MemoryRouter>
        </Provider>)

        const result = screen.getByTestId("app-logo");

        expect(result).toBeInTheDocument()
    })
})

describe("it should show searchbar on mount",()=>{
    it("it should render search bar",async()=>{
        render(<Provider store={store}>
            <MemoryRouter>
                <Header/>
            </MemoryRouter>
        </Provider>)
        const result = screen.getByTestId("searchbar");
        
        expect(result).toBeInTheDocument();
    })

    it("should show text typed in searchbox",async()=>{
        const user = userEvent.setup();
        render(<Provider store={store}>
            <MemoryRouter>
                <Header/>
            </MemoryRouter>
        </Provider>)

        const searchInput = screen.getByTestId("search-input")

        await user.type(searchInput,"cat")

        expect(searchInput).toHaveValue("cat")

    })
})