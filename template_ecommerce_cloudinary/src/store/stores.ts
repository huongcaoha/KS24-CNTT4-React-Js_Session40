import { configureStore } from "@reduxjs/toolkit";
import categoryManager from "./categorySlice";
import productManager from "./productSlice";

const stores = configureStore({
    reducer : {
        categoryManager ,
        productManager
    }
});

export default stores ;

export type RootState = ReturnType<typeof stores.getState> ;