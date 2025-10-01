import axios from "axios";
import type { Category } from "../types/type";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const initialState : Category[] = [] ;

export const getAllCategory = createAsyncThunk("category/getAllCategory" , async () => {
    try {
        const response = await axios.get("http://localhost:8080/categories");
        return response.data;
    } catch (error) {
        alert(error);
        return null ;
    }
});

export const addCategory = createAsyncThunk("category/addCategory" , async (category : Category) => {
    try {
        const response = await axios.post("http://localhost:8080/categories" , category);
    return response.data;
    }catch (error) {
        alert(error);
        return null ;
    }
});

export const updateCategory = createAsyncThunk("category/updateCategory",async (category : Category) => {
    try {
        const response = await axios.put(`http://localhost:8080/categories/${category.id}` , category);
    return response.data;
    } catch (error) {
        alert(error);
        return null ;
    }
});

export const deleteCategory = createAsyncThunk("category/deleteCategory" , async (id : string) => {
    try {
         await axios.delete(`http://localhost:8080/categories/${id}`);
    return id;
    }catch (error) {
        alert(error);
        return null ;
    }
});

const categorySlice = createSlice({
    name : "category",
    initialState ,
    reducers : {} ,
    extraReducers : (builder) => {
        builder 
            .addCase(getAllCategory.fulfilled, (state , action) => {
                if(action.payload !== null){
                   return state = action.payload ;
                }
            })
            .addCase(addCategory.fulfilled, (state ,action) => {
                if(action.payload !== null){
                    state.push(action.payload);
                }
            })
            .addCase(updateCategory.fulfilled,(state,action) => {
                if(action.payload !== null){
                    const index = state.findIndex((cate) => cate.id === action.payload.id);
                    state[index] = action.payload;
                }
            })
            .addCase(deleteCategory.fulfilled,(state,action) => {
                if(action.payload !== null){
                   return state = state.filter((cate) => cate.id !== action.payload);
                }
            })
    }
});

export default categorySlice.reducer ;