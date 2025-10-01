import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Product } from "../types/type";
import axios from "axios";

const initialState : Product[] = [] ;

export const getAllProduct = createAsyncThunk("product/getAllProduct",async () => {
    try {
        const response = await axios.get("http://localhost:8080/products");
        return response.data ;
    } catch (error) {
        alert(error);
        return null ;
    }
});

export const addProduct = createAsyncThunk("product/addProduct",async (product : Product) => {
    try {
        const response = await axios.post("http://localhost:8080/products" , product);
        return response.data ;
    } catch (error) {
        alert(error);
        return null ;
    }
});

export const updateProduct = createAsyncThunk("product/updateProduct",async (product : Product) => {
    try {
        const response = await axios.put(`http://localhost:8080/products/${product.id}` , product);
        return response.data ;
    } catch (error) {
        alert(error);
        return null ;
    }
});

export const deleteProduct = createAsyncThunk("product/deleteProduct",async (id : string) => {
    try {
        await axios.delete(`http://localhost:8080/products/${id}`);
        return id ;
    } catch (error) {
        alert(error);
        return null ;
    }
});


const productSlice = createSlice({
    name : "products",
    initialState , 
    reducers : {} ,
    extraReducers : (builder) => {
        builder
            .addCase(getAllProduct.fulfilled , (state ,action) => {
                if(action.payload !== null){
                   return state = action.payload ;
                }
            })
            .addCase(addProduct.fulfilled,(state,action) => {
                if(action.payload !== null){
                    state.push(action.payload);
                }
            })
            .addCase(updateProduct.fulfilled,(state ,action) => {
                if(action.payload !== null){
                    const index = state.findIndex((product) => product.id === action.payload.id);
                    state[index] = action.payload;
                }
            })
            .addCase(deleteProduct.fulfilled,(state,action) => {
                console.log(action.payload);
                if(action.payload !== null){
                  return  state = state.filter((product) => product.id !== action.payload);
                }
            })
    }
});

export default productSlice.reducer ;