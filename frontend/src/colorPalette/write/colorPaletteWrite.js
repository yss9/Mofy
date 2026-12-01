import {useEffect, useRef, useState} from "react";
import axios from "axios";
import {useRouter} from "next/router";
import * as S from "./colorPaletteStyles";
import {ImageBox} from "./colorPaletteStyles";
import { PlusOutlined } from '@ant-design/icons';
import { Input, Space, Tag, theme, Tooltip } from 'antd';
import Cookies from "js-cookie";

export default function ColorPaletteWrite(props){
    const router = useRouter()
    const [isActive, setIsActive] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [reqData, setReqData] = useState([])

    const accessToken = Cookies.get('access_token')
    const refreshToken = Cookies.get('refresh_token')



    const [image, setImage] = useState(null)
    const [uploadError, setUploadError] = useState("");
    const [submitting, setSubmitting] = useState(false);



    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImage(file);
        setUploadError("");
    }



    const onClickSubmit = async () => {

        if (!image) {
            alert("사진을 업로드 하셔야 합니다!")
            return;
        }

        const formData = new FormData();
        formData.append('before_image', image);
        setSubmitting(true);
        setUploadError("");
        try {
            await axios.post("http://127.0.0.1:8000/palcreate/", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${accessToken}`,
                },
            });
            alert("팔레트를 보여드릴게요!");
            router.push("/colorPalette/detail/");
        } catch (error) {
            const response = error.response;
            const noColors = response?.status === 422 && response.data?.code === "no_foreground_colors";
            setUploadError(noColors
                ? "옷의 색을 찾지 못했습니다. 배경과 옷이 잘 구분되는 사진을 다시 선택해 주세요."
                : "팔레트를 만들지 못했습니다. 잠시 후 다시 시도해 주세요.");
        } finally {
            setSubmitting(false);
        }
    }



    return (
        <>
            <S.Wrapper>
                <S.Title>Color Palette</S.Title>

                

                <S.ImageWrapper>
                    <S.Label>사진첨부</S.Label>
               {/*     <S.ImageBox>
                        {fileUrls.map((el, index) => (
                            <Uploads01
                                key={uuidv4()}
                                index={index}
                                fileUrl={el}
                                onChangeFileUrls={onChangeFileUrls}
                            />
                        ))}
                    </S.ImageBox>*/}
                    <input type="file" onChange={handleImageChange} disabled={submitting} />
                    {uploadError && <p role="alert">{uploadError}</p>}

                </S.ImageWrapper>



                <S.ButtonWrapper>
                    <S.SubmitButton onClick={onClickSubmit} disabled={submitting}>팔레트</S.SubmitButton>
                </S.ButtonWrapper>
            </S.Wrapper>
        </>

    )



}
