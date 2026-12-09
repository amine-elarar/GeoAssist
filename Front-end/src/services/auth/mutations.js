import { useMutation } from '@tanstack/react-query';
import { loginApi } from './api';
import { useAuth } from '../../context/AuthContext';
export const useLoginMutation = ()=>{
    const {login} = useAuth()
    return useMutation({
        mutationFn:loginApi,
        onSuccess:({token, user})=>{
            login(token, user)
        }
    })
}