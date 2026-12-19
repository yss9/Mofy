import React from "react";
import useMailbox from "./useMailbox";
import {
    Wrapper,
    ConsentWrapper,
    Title,
    TitleWrapper,
    NoteList,
    NoteItem,
    AddNoteButton,
    AddNoteButtonWrapper,
    Line,
    GoOutBtn,
    Imoticon,
    MySendMsgBtnWrapper,
    MySendMsgBtn,
    MyGetMsgBtnWrapper,
    MyGetMsgBtn,
    ButtonWrapper,
    BarTitle, BarTitleWrapper,
} from '../../styles/styles/BoardsMessage'

export default function BoardsNotePage() {
    const { messages, notice, refresh } = useMailbox(2, "받은 쪽지가 없습니다.");

    const onClickMarket = () => {
        window.location.href = "http://localhost:3000/marketBoard/"
    }
    const onClickWriteMsg = () => {
        window.location.href = "http://localhost:3000/mks/writeMessage"
    }
    const onClickSendMsg = () => {
        window.location.href = "http://localhost:3000/mks/mySendMessage"
    }

    const onClickHome = () => {
        window.location.href = "http://localhost:3000/mainPage"
    }

    return (
        <>
            <BarTitleWrapper>
                <BarTitle onClick={onClickHome}>MOFY</BarTitle>
            </BarTitleWrapper>
            <Wrapper>
                <ConsentWrapper>
                    <TitleWrapper>
                        <Title>받은 메세지함</Title>
                        <AddNoteButtonWrapper>
                            <AddNoteButton onClick={refresh}>새로고침</AddNoteButton>
                            <GoOutBtn onClick={onClickMarket}>✕</GoOutBtn>
                        </AddNoteButtonWrapper>
                    </TitleWrapper>
                    <NoteList>
                        {notice && <p role="status">{notice}</p>}
                        {messages?.map((message, index) => (
                            <React.Fragment key={message.id}>
                                <NoteItem>{message.send_name ?? message.sendID}: {message.message}</NoteItem>
                                {index !== messages.length - 1 && <Line />}
                            </React.Fragment>
                        ))}
                    </NoteList>
                </ConsentWrapper>
            </Wrapper>
            <ButtonWrapper>
                <Imoticon>✉</Imoticon>
                <MySendMsgBtnWrapper>
                    <MySendMsgBtn onClick={onClickWriteMsg}>메세지 쓰기</MySendMsgBtn>
                </MySendMsgBtnWrapper>
                <MyGetMsgBtnWrapper>
                    <MyGetMsgBtn onClick={onClickSendMsg}>보낸 메세지</MyGetMsgBtn>
                </MyGetMsgBtnWrapper>
            </ButtonWrapper>
        </>
    );
}
