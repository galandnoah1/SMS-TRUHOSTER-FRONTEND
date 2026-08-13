import "./StudentPage.css"
import { reportCardApi } from "../api/client";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import BulletinComponent from "../components/BulletinComponent";
function PrintPage()
{
    const {id} = useParams();

    const [reportCard, setReportCard] = useState(null)
    const [errors, setErrors] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchReportCard = async (id) => {
        setLoading(true)
        setErrors([])
        try {
            const response = await reportCardApi.getReportCard(id);

            if(response.status >= 200 && response.status <=300)
            {
                setReportCard(response.data)
            }
            else
            {
                setErrors([ response.error.data.error])
            }
            
        } catch (error) {
            console.log(error.response?.data?.error);
            setErrors([error.response?.data?.error])
        }
        finally{
            setLoading(false)
        }
    }

    useEffect(()=>{
        fetchReportCard(id)
    },[])

    return (
        <>
            <div className="print-page">
                {
                    loading ? "Chargement..." : (
                        <BulletinComponent 
                            reportCard={reportCard}
                        />
                    )
                }

                {errors.length > 0 && (
                    <div>
                        {errors}
                    </div>
                )}
            </div>
        </>
    );
}

export default PrintPage