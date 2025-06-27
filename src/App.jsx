// eslint-disable-next-line no-unused-vars
import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./components/MainLayout.jsx";
import Login from "./components/auth/Login.jsx";
import Register from "./components/auth/Register.jsx";
import VerifyPassword from "./components/auth/VerifyPassword.jsx";

import Users from './components/pages/ceho/Users.jsx';



// user

import EditUsers from "./components/pages/ceho/EditUsers.jsx";
import ResetPassword from "./components/auth/ResetPassword.jsx";
import ChangePassword from "./components/auth/ChangePassword.jsx";
import CommunityHealthWorkHome from "./components/pages/chw/Home.jsx";
import Communit_Health_Work_Layout from "./components/community_health_work/Communit_Health_Work_Layout.jsx";
import Citizen_Layout from "./components/citizen/Citizen_Layout.jsx";
import Layout from "./components/ceho(admin)/Layout.jsx";
import ManageTrainings from "./components/pages/ceho/Training.jsx";
import EditTraining from "./components/pages/ceho/EditTraining.jsx";
import AdminViewTraining from "./components/pages/ceho/ViewTraining.jsx";
import CreateTraining from "./components/pages/ceho/CreateTraining.jsx";
import ManagetrainingCandidates from "./components/pages/ceho/TraningCandidates.jsx";
import AdminViewTrainingCandidateDetails from "./components/pages/ceho/ViewTrainingCandidateDeatails.jsx";
import AdminCreateTrainingCandidate from "./components/pages/ceho/CreateNewTrainingCandidate.jsx";
import AdminEditTrainingCandidate from "./components/pages/ceho/EditTrainingCandidate.jsx";
import AdminViewWorkerDetails from "./components/pages/ceho/ViewHealthWork.jsx";
import AdminEditWorkerDetails from "./components/pages/ceho/EditWorkerDetails.jsx";
import AdminCreateWorker from "./components/pages/ceho/CreateNewWorker.jsx";
import AdminManageAppointments from "./components/pages/ceho/Appointments.jsx";
import AdminViewAppointmentDetails from "./components/pages/ceho/ViewAppointmentDetails.jsx";
import CommunityHealthWorkTrainings from "./components/pages/chw/MyTrainings.jsx";
import CommunityHealthWork_ViewTrainingDetails from "./components/pages/chw/MyTrainingDetails.jsx";
import CommunityHealthWork_ApplyNewTraining from "./components/pages/chw/TakeNewTraining.jsx";
import CommunityHealthWorker_ManageAppointments from "./components/pages/chw/MyAppointments.jsx";
import CommunityHealthWorkerViewAppointmentDetails from "./components/pages/chw/ViewAppointmentDetails.jsx";
import AdminHome from "./components/pages/ceho/Home.jsx";
import AdminManageExams from "./components/pages/ceho/ManageExams.jsx";
import AdminCreateExam from "./components/pages/ceho/CreateNewExam.jsx";
import AdminManageExamQuestions from "./components/pages/ceho/ManageExamQuestions.jsx";
import AdminManageExamResults from "./components/pages/ceho/ManageResults.jsx";
import CommunityHealthWork_TakeTrainingExam from "./components/pages/chw/TakeNewTraingExam.jsx";
import CommunityHealthWorkResults from "./components/pages/chw/MyAwards.jsx";
import CommunityHealthWorkManageReports from "./components/pages/chw/MyReports.jsx";
import AdminManageReports from "./components/pages/ceho/ManageReports.jsx";
import CommunityHealthWorkManageActivities from "./components/pages/chw/MyActivities.jsx";
import Citizen_ManageAppointments from "./components/pages/citizen/MyAppointments.jsx";
import CitizenCreateAppointment from "./components/pages/citizen/CreateNewAppointment.jsx";
import CitizenEditAppointment from "./components/pages/citizen/EditAppointment.jsx";
import CitizenTrainings from "./components/pages/citizen/MyTrainings.jsx";
import CitizenTrainingDetails from "./components/pages/citizen/MyTrainingDetails.jsx";
import Citizen_ApplyNewTraining from "./components/pages/citizen/TakeNewTraining.jsx";
import CitizenHome from "./components/pages/citizen/CitizenHome.jsx";
import Citizen_TakeTrainingExam from "./components/pages/citizen/TakeExam.jsx";
import CitizenResults from "./components/pages/citizen/MyCertificates.jsx";
import CitizenCertificateView from "./components/pages/citizen/CiticenCertificate.jsx";
import CommunityHealthWork_CertificateView from "./components/pages/chw/Certificate.jsx";
import CreateUser from "./components/pages/ceho/CreateNewUser.jsx";
import ManageServices from "./components/pages/ceho/Services.jsx";
import AdminViewService from "./components/pages/ceho/ViewService.jsx";
import EditService from "./components/pages/ceho/EditService.jsx";
import CreateService from "./components/pages/ceho/CreateService.jsx";
import EnhancedCameraRegistration from "./components/pages/chw/RegisterWorker.jsx";
import ManageLearners from "./components/pages/ceho/Workers.jsx";
import LearnerTrainings from "./components/pages/chw/Trainings.jsx";
import Admin_CertificateView from "./components/pages/ceho/Certificate.jsx";
import AdminProfile from "./components/pages/ceho/AdminProfile.jsx";
import LearnerProfile from "./components/pages/chw/Profile.jsx";
import Learner_Manage_Feedbacks from "./components/pages/chw/manageFeedbacks.jsx";
import Admin_Manage_Feedbacks from "./components/pages/ceho/manage_feedbacks.jsx";



const App = () => {
  useEffect(() => {
    AOS.init({
      offset: 100,
      duration: 800,
      easing: "ease-in",
      delay: 100,
    });


    AOS.refresh();
  }, []);

  return (
    <div className="bg-white dark:bg-black dark:text-white text-black overflow-x-hidden">
      <BrowserRouter>
        <Routes>

          {/* Home view */}
          <Route path="/" element={<MainLayout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/verifypassword" element={<VerifyPassword />} />
          <Route path="/password-reset"  element={<ResetPassword />} />
          <Route path="/changePassword" element={<ChangePassword />} />
          <Route path="/register" element={<EnhancedCameraRegistration />} />

           {/* End Home view */}

            {/* Admin */}

          <Route path="/admin" element={<Layout />} >
            <Route index element={<AdminHome />} />
            <Route path="/admin/users" element={<Users />} />
            <Route path="/admin/edituser/:id" element={<EditUsers />} />
            <Route path="/admin/createUser/" element={<CreateUser />} />

            <Route path="/admin/training" element={<ManageTrainings />} />
            <Route path="/admin/training/:id" element={<AdminViewTraining />} />
            <Route path="/admin/edittraining/:id" element={<EditTraining />} />
            <Route path="/admin/createtraining/" element={<CreateTraining />} />


            <Route path="/admin/learner" element={<ManagetrainingCandidates />} />
            <Route path="/admin/viewTrainingCandidate/:id" element={<AdminViewTrainingCandidateDetails />} />
            <Route path="/admin/createTrainingCandidate/" element={<AdminCreateTrainingCandidate />} />
            <Route path="/admin/editTrainingCandidate/:id" element={<AdminEditTrainingCandidate />} />

            <Route path="/admin/worker" element={<ManageLearners />} />
            <Route path="/admin/viewWorker/:id" element={<AdminViewWorkerDetails />} />
            <Route path="/admin/editLearner/:id" element={<AdminEditWorkerDetails />} />
            <Route path="/admin/createWorker/" element={<AdminCreateWorker />} />

            <Route path="/admin/appointments" element={<AdminManageAppointments />} />
            <Route path="/admin/viewAppointmentDetails/:id" element={<AdminViewAppointmentDetails />} />

            <Route path="/admin/exams" element={<AdminManageExams />} />
            {/* <Route path="/admin/editexam/:id" element={<AdminManageExams />} /> */}
            <Route path="/admin/createExam" element={<AdminCreateExam />} />
            <Route path="/admin/viewExam/:id" element={<AdminManageExamQuestions />} />

            <Route path="/admin/results" element={<AdminManageExamResults />} />
            <Route path="/admin/reports" element={<AdminManageReports />} />

            <Route path="/admin/services" element={<ManageServices />} />
            <Route path="/admin/viewService/:id" element={<AdminViewService />} />
            <Route path="/admin/editService/:id" element={<EditService />} />
            <Route path="/admin/createService/" element={<CreateService />} />
            <Route path="/admin/viewresult/:id" element={<Admin_CertificateView />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
            <Route path="/admin/feedback" element={<Admin_Manage_Feedbacks />} />

          </Route>

           {/* End of Admin route*/}

          {/* Community Health Work Route */}

          <Route path="/learner" element={<Communit_Health_Work_Layout />}>
            <Route index element={<CommunityHealthWorkHome />} />
            <Route path="/learner/training" element={<LearnerTrainings />} />
            <Route path="/learner/trainings" element={<CommunityHealthWorkTrainings />} />
            
            <Route path="/learner/myTrainingDetails/:id" element={<CommunityHealthWork_ViewTrainingDetails />} />
            <Route path="/learner/apply-training/:trainingId" element={<CommunityHealthWork_ApplyNewTraining />} />

            <Route path="/learner/appointments" element={<CommunityHealthWorker_ManageAppointments />} />
            <Route path="/learner/viewAppointmentDetails/:id" element={<CommunityHealthWorkerViewAppointmentDetails />} />

            <Route path="/learner/takeExam/:id" element={<CommunityHealthWork_TakeTrainingExam />} />
            <Route path="/learner/myCertificates" element={<CommunityHealthWorkResults />} />
            <Route path="/learner/myReports" element={<CommunityHealthWorkManageReports />} />
            <Route path="/learner/activities" element={<CommunityHealthWorkManageActivities />} />
            <Route path="/learner/viewCertificate/:id" element={<CommunityHealthWork_CertificateView />} />
            <Route path="/learner/profile" element={<LearnerProfile />} />
            <Route path="/learner/feedback" element={<Learner_Manage_Feedbacks />} />

          </Route>
              {/* End of community health work route*/}

              {/* Citizen Route */}

          <Route path="/citizen" element={<Citizen_Layout />}>

              <Route index element={<CitizenHome />} />
              <Route path="/citizen/appointments" element={<Citizen_ManageAppointments />} />
              <Route path="/citizen/createAppointment" element={<CitizenCreateAppointment />} />
              <Route path="/citizen/editAppointment/:id" element={<CitizenEditAppointment />} />

              <Route path="/citizen/trainings" element={<CitizenTrainings />} />
              <Route path="/citizen/myTrainingDetails/:id" element={<CitizenTrainingDetails />} />
              <Route path="/citizen/apply-training/:trainingId" element={<Citizen_ApplyNewTraining />} />
              <Route path="/citizen/takeExam/:id" element={<Citizen_TakeTrainingExam />} />

              <Route path="/citizen/certificates" element={<CitizenResults />} />
              <Route path="/citizen/viewCertificate/:id" element={<CitizenCertificateView />} />

            

          </Route>
              {/* End of User route */}

        </Routes>
      </BrowserRouter>
    </div>
  );
};

export default App;
