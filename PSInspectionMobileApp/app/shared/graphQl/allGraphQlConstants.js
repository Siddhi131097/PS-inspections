import gql from 'graphql-tag';

const AllGraphqlConstant = {
  UPDATE_USER: gql`
    mutation Updateuser($id: String, $updates: usersMutationInput) {
      updateusers(_id: $id, Updates: $updates) {
        success
        users {
          _id
          profile {
            isOnline
            address {
              address
            }
            firstName
            lastName
            mobileNumber
            externalCustomerId
            externalInspectorId
            externalContractId
          }
          companyData {
            _id
            abn
            name
          }
        }
      }
    }
  `,
  GET_USER_PROFILE: gql`
    query Getuser($id: String) {
      getusers(_id: $id) {
        users {
          _id
          emails {
            address
            verified
          }
          profile {
            isOnline
            status
            customerType
            name
            firstName
            lastName
            parentCustomerId
            address {
              address
              location {
                coordinates
              }
            }
            mobileNumber
            profilePictureId
            externalContractId
            externalInspectorId
            externalCustomerId
            externalRole
          }
          reviewRatingData {
            rating
            _id
          }
          company {
            abn
            name
          }
          roles
        }
      }
    }
  `,
  CREATE_JOB_MUTATION: gql`
    mutation CreateJob($input: jobsInput!) {
      createjobs(jobs: $input) {
        jobs {
          name
          jobType {
            _id
            typeName
          }
          description
          notes
          customerId
          status
          siteId
          _id
        }
        success
      }
    }
  `,
  CREATE_CUSTOMER_MEDIA: gql`
    mutation CreatecustomerMedia($customerMedia: customerMediaInput) {
      createcustomerMedia(customerMedia: $customerMedia) {
        success
      }
    }
  `,
  UPDATE_JOB_MUTATION: gql`
    mutation UpdateJob($id: String!, $updates: jobsMutationInput!) {
      updatejobs(_id: $id, Updates: $updates) {
        jobs {
          _id
          siteId
          name
          description
          notes
          jobType {
            _id
            typeName
          }
          dueDate
          siteAddress {
            externalSiteId
            address {
              location {
                coordinates
              }
            }
          }
          stage
          status {
            Color
            ID
            Name
          }
        }
        success
      }
    }
  `,
  CREATE_MEDIA_MUTATION: gql`
    mutation CreateMedia($media: mediaInput) {
      createmedia(media: $media) {
        success
        media {
          _id
          createdById
          fileExtension
          fileName
          fileSize
          fileType
          fileUrl
          key
        }
      }
    }
  `,
  UPDATE_MEDIA_MUTATION: gql`
    mutation UpdateMedia($id: String!, $updates: mediaMutationInput!) {
      updatemedia(_id: $id, Updates: $updates) {
        media {
          _id
          fileName
          fileType
          fileUrl
          fileSize
          fileExtension
          createdAt
          updatedAt
          key
          version
        }
        success
        Meta {
          elapsedTime
        }
      }
    }
  `,
  DELETE_MEDIA_MUTATION: gql`
    mutation DeleteMedia($id: String!) {
      deletemedia(_id: $id) {
        success
        Meta {
          elapsedTime
        }
      }
    }
  `,
  CREATE_JOB_MEDIA_MUTATION: gql`
    mutation CreatejobMedia($jobMedia: jobMediaInput) {
      createjobMedia(jobMedia: $jobMedia) {
        success
        jobMedia {
          mediaIds
        }
      }
    }
  `,
  UPDATE_JOB_MEDIA_MUTATION: gql`
    mutation UpdateJobMedia($id: String!, $updates: jobMediaMutationInput!) {
      updatejobMedia(_id: $id, Updates: $updates) {
        jobMedia {
          _id
          jobId
          addedById
          status
          mediaIds
          mediaDate
          createdAt
          updatedAt
        }
        success
        Meta {
          elapsedTime
        }
      }
    }
  `,
  GET_JOB_QUERY: gql`
    query GetJob($id: String!) {
      getjobs(_id: $id) {
        jobs {
          _id
          customerId
          siteId
          name
          jobType {
            typeName
            _id
          }
          description
          dateIssued
          dueDate
          notes
          preferredStartTime
          preferredEndTime
          installationType {
            name
          }
          siteAddress {
            address {
              location {
                coordinates
              }
              city
              state
              postalCode
              country
              address
            }
            primaryContact {
              altPhone
              cellPhone
              department
              email
              externalContactId
              familyName
              fax
              givenName
              notes
              position
              title
              workPhone
            }
          }
          stage
          status {
            Name
            ID
            Color
          }
          tags {
            Name
            ID
          }
          jobScheduleInfo {
            schedules {
              endDateTime
              startDateTime
              endTime
              hours
              startTime
            }
          }
          inspectorNotes
          customerNotes
        }
      }
    }
  `,
  UPDATE_CUSTOMER_MEDIA: gql`
    mutation UpdatecustomerMedia($id: String, $updates: customerMediaMutationInput) {
      updatecustomerMedia(_id: $id, Updates: $updates) {
        success
      }
    }
  `,
  DELETE_CUSTOMER_MEDIA: gql`
    mutation DeletecustomerMedia($id: String) {
      deletecustomerMedia(_id: $id) {
        success
      }
    }
  `,
  GET_JOB_MEDIA_QUERY: gql`
    query GetJobMedia($jobId: String!) {
      alljobMedias(OR: {jobId: $jobId}) {
        jobMedias {
          _id
          addedById
          status
          mediaDate
          createdAt
          medias {
            _id
            fileName
            fileType
            fileUrl
            fileSize
            fileExtension
            createdAt
            key
          }
        }
        Meta {
          count
        }
      }
    }
  `,
  GET_JOBS_WITH_FILTERS: gql`
    query Alljobss(
      $limit: Int
      $page: Int
      $skip: Int
      $pageSize: Int
      $sort: jobsSort
      $contractorAssignmentInfo: contractorJobAssignmentFilters
      $or: [jobsFilters]
      $contractorAssignmentInfoCount: Int
      $stageIn: [String]
      $stageNin: [String]
      $customerId: String
      $idIn: [String]
      $nameRegex: String
    ) {
      alljobss(
        LIMIT: $limit
        PAGE: $page
        PAGE_SIZE: $pageSize
        SORT: $sort
        contractorAssignmentInfo: $contractorAssignmentInfo
        SKIP: $skip
        OR: $or
        contractorAssignmentInfo_count: $contractorAssignmentInfoCount
        stage_in: $stageIn
        stage_nin: $stageNin
        customerId: $customerId
        _id_in: $idIn
        name_regex: $nameRegex
      ) {
        jobss {
          jobData {
            _id
            medias {
              fileUrl
              fileType
              fileSize
              fileName
              fileExtension
              _id
              key
              version
            }
          }
          customJobId
          siteId
          preferredEndTime
          preferredStartTime
          notes
          dateIssued
          customerId
          name
          description
          jobType {
            typeName
            _id
          }
          dueDate
          _id
          customerData {
            profile {
              firstName
              lastName
              name
              isOnline
            }
          }
          siteAddress {
            address {
              location {
                coordinates
              }
              address
              city
              state
              postalCode
              country
            }
          }
          installationTypeId
          installationType {
            name
          }
          contractorAssignmentInfo {
            contractorId
            jobAssignmentId
          }
          externalJobId
          stage
          status {
            Color
            ID
            Name
          }
          total {
            ExTax
            IncTax
            Tax
          }
          orderNo
          contractorJobInfo {
            total {
              ExTax
              IncTax
              ReverseChargeTax
            }
            externalContractorJobId
            jobStatus
          }
          purchaseOrderInfo {
            externalVendorOrderId
            purchaseOrderMedias {
              purchaseMediaInfo {
                fileUrl
                fileType
                fileName
              }
            }
            orderStatus
          }
          jobScheduleInfo {
            schedules {
              endDateTime
              endTime
              hours
              scheduleRateDetail {
                name
                scheduleRateId
              }
              startDateTime
              startTime
            }
          }
        }
        Meta {
          count
        }
      }
    }
  `,
  GET_JOB_BY_ID: gql`
    query Getjobs($id: String) {
      getjobs(_id: $id) {
        jobs {
          jobInfo {
            jobCompletionId
          }
          siteId
          _id
          jobType {
            typeName
            _id
          }
          dueDate
          jobData {
            medias {
              fileUrl
              fileType
              fileSize
              fileName
              fileExtension
              key
            }
            jobId
          }
          customerId
          notes
          description
          dateIssued
          name
          customerData {
            profile {
              isOnline
              address {
                address
              }
              firstName
              lastName
              name
              mobileNumber
            }
            roles
            emails {
              address
            }
            companyData {
              name
            }
          }
          installationTypeId
          installationType {
            name
            parentId
          }
          siteAddress {
            address {
              location {
                coordinates
              }
              city
              state
              postalCode
              country
              address
            }
            primaryContact {
              altPhone
              cellPhone
              department
              email
              externalContactId
              familyName
              fax
              givenName
              notes
              position
              title
              workPhone
            }
          }
          preferredStartTime
          preferredEndTime
          customJobId
          completedAt
          contractorAssignmentInfo {
            contractorId
            jobAssignmentId
          }
          workOrderNo
          externalJobId
          stage
          status {
            Name
            ID
            Color
          }
          tags {
            Name
            ID
          }
          jobScheduleInfo {
            schedules {
              endDateTime
              startDateTime
              endTime
              hours
              startTime
            }
          }
          inspectorNotes
          customerNotes
          contractorJobInfo {
            total {
              ExTax
              IncTax
              ReverseChargeTax
            }
            externalContractorJobId
            jobStatus
          }
          purchaseOrderInfo {
            externalVendorOrderId
            purchaseOrderMedias {
              purchaseMediaInfo {
                fileUrl
                fileType
                fileName
                fileSize
                fileExtension
                key
              }
            }
            orderStatus
          }
          jobDetail {
            status
            inspectionCompletedDate
          }
          customerPrimaryContact {
            workPhone
            title
            position
            notes
            givenName
            fax
            familyName
            externalContactId
            email
            department
            cellPhone
            altPhone
          }
        }
      }
    }
  `,
  GET_MEDIA: gql`
    query GetMedia($id: String) {
      getmedia(_id: $id) {
        media {
          fileExtension
          fileName
          fileSize
          fileType
          fileUrl
          key
        }
      }
    }
  `,
  GET_ALL_COUNTERS: gql`
    query GetAllCounters {
      allcounters {
        counters {
          _id
          count
          key
        }
      }
    }
  `,
  CREATE_COUNTER_MUTATION: gql`
    mutation Createcounter($counter: counterInput) {
      createcounter(counter: $counter) {
        success
        counter {
          count
          key
        }
      }
    }
  `,
  UPDATE_COUNTER_MUTATION: gql`
    mutation Updatecounter($id: String, $updates: counterMutationInput) {
      updatecounter(_id: $id, Updates: $updates) {
        success
        counter {
          count
          _id
          key
        }
      }
    }
  `,
  GET_ALL_USER: gql`
    query Allusers($profile: userProfileFilters, $roles: String) {
      alluserss(profile: $profile, roles: $roles) {
        userss {
          companyData {
            name
          }
          _id
          companyId
          profile {
            isOnline
            firstName
            lastName
            name
            customerType
            status
            externalCustomerId
            externalInspectorId
            externalRole
          }
          emails {
            address
            verified
          }
          reviewRatingData {
            rating
          }
          inspectorInfo {
            licenseId
          }
        }
      }
    }
  `,
  GET_SITES_LIST: gql`
    query Allsitess($userId: String, $statusNin: [String]) {
      allsitess(userId: $userId, status_nin: $statusNin) {
        sitess {
          _id
          address {
            address
            location {
              coordinates
            }
          }
          userId
          name
          externalSiteId
        }
      }
    }
  `,
  UPDATE_SITE: gql`
    mutation Updatesites($id: String, $updates: sitesMutationInput) {
      updatesites(_id: $id, Updates: $updates) {
        sites {
          _id
          userId
          name
          address {
            address
            location {
              coordinates
            }
          }
        }
        success
      }
    }
  `,
  CREATE_SITE: gql`
    mutation Createsites($sites: sitesInput) {
      createsites(sites: $sites) {
        success
        sites {
          _id
          externalSiteId
        }
      }
    }
  `,
  GET_SITE_BY_ID: gql`
    query Getsites($id: String) {
      getsites(_id: $id) {
        sites {
          address {
            address
            location {
              coordinates
            }
          }
          name
          _id
          externalSiteId
        }
      }
    }
  `,
  DELETE_SITE: gql`
    mutation Deletesites($id: String) {
      deletesites(_id: $id) {
        success
      }
    }
  `,
  CHECK_ROOM_EXISTS: gql`
    query CheckRoomExists($userIds: [String]!) {
      allroomss(userIds_containsAll: $userIds, SORT: {createdAt: -1}, LIMIT: 1) {
        roomss {
          _id
          userIds
          status
          messageCount
        }
        Meta {
          count
        }
      }
    }
  `,
  CREATE_CHAT_ROOM_MUTATION: gql`
    mutation CreateRoom($rooms: roomsInput!) {
      createrooms(rooms: $rooms) {
        rooms {
          _id
          userIds
          status
          messageCount
          createdAt
        }
        success
      }
    }
  `,
  SEND_MESSAGE_MUTATION: gql`
    mutation SendMessage($messages: messagesInput!) {
      createmessages(messages: $messages) {
        messages {
          _id
          userId
          roomId
          text
          status
          isRead
        }
        success
      }
    }
  `,
  GET_CHAT_MESSAGES: gql`
    query GetMessages($roomId: String!) {
      allmessagess(roomId: $roomId, SORT: {createdAt: -1}, LIMIT: 50) {
        messagess {
          _id
          userId
          roomId
          text
          status
          isRead
          isDeleted
          createdAt
          userData {
            _id
            profile {
              isOnline
              firstName
              lastName
              name
            }
            companyData {
              name
            }
          }
        }
        Meta {
          count
        }
      }
    }
  `,
  GET_ROOMS_FOR_USER: gql`
    query GetRoomsForUser($userId: String!) {
      allroomss(userIds_contains: $userId, SORT: {createdAt: -1}, LIMIT: 20, SKIP: 0) {
        roomss {
          _id
          userIds
          status
          messageCount
          isClosed
          createdAt
          updatedAt
          typingUserIds
          userData {
            # Fetch all participants' details
            _id
            profile {
              isOnline
              firstName
              lastName
              name
              profilePictureId # Assuming this links to the media object
            }
            companyData {
              name
            }
          }
          room(SORT: {createdAt: -1}, LIMIT: 1) {
            # Last message
            _id
            text
            createdAt
            isRead
            status
            userData {
              # Sender of the last message
              _id
              profile {
                isOnline
                firstName
                lastName
                name
              }
              companyData {
                name
              }
            }
          }
        }
        Meta {
          count
        }
      }
    }
  `,
  NEW_MESSAGE_SUBSCRIPTION: gql`
    subscription NewMessage {
      messagescreate {
        _id
        userId
        roomId
        text
        createdAt
        status
        isRead
        isDeleted
      }
    }
  `,
  UPDATE_TYPING_STATUS_MUTATION: gql`
    mutation UpdateTypingStatus($roomId: String!, $updates: roomsMutationInput!) {
      updaterooms(_id: $roomId, Updates: $updates) {
        rooms {
          _id
          typingUserIds
        }
        success
      }
    }
  `,
  UPDATE_ROOM_SUBSCRIPTION: gql`
    subscription RoomUpdate($id: String!) {
      roomsupdateId(_id: $id) {
        _id
        typingUserIds
      }
    }
  `,
  UPDATE_MESSAGE_STATUS_MUTATION: gql`
    mutation UpdateMessageStatus($id: String!, $updates: messagesMutationInput!) {
      updatemessages(_id: $id, Updates: $updates) {
        messages {
          _id
          status
          isRead
        }
      }
    }
  `,
  UPDATE_MESSAGE_SUBSCRIPTION: gql`
    subscription MessageUpdate {
      messagesupdate {
        _id
        roomId
        isRead
        status
      }
    }
  `,
  GET_UNREAD_MESSAGES_COUNT_QUERY: gql`
    query GetUnreadMessagesCount($roomId: String!, $userId: String!) {
      allmessagess(roomId: $roomId, userId_ne: $userId, isRead: false) {
        Meta {
          count
        }
      }
    }
  `,
  GET_ALL_JOB_TYPES_QUERY: gql`
    query GetAllJobTypes {
      alljobTypes {
        jobTypes {
          _id
          typeName
        }
      }
    }
  `,
  GET_USER_NOTIFICATION: gql`
    query Allnotificationss($limit: Int, $skip: Int, $userId: String, $sort: notificationsSort) {
      allnotificationss(SKIP: $skip, LIMIT: $limit, userId: $userId, SORT: $sort) {
        notificationss {
          userId
          title
          status
          message
          markAsRead
          date
          _id
        }
      }
    }
  `,
  UPDATE_NOTIFICATION: gql`
    mutation Updatenotifications($id: String, $updates: notificationsMutationInput) {
      updatenotifications(_id: $id, Updates: $updates) {
        success
      }
    }
  `,
  UPDATE_ALL_NOTIFICATION: gql`
    mutation Updatenotificationss($match: notificationsFilters, $updates: notificationsMutationInput) {
      updatenotificationssBulk(Match: $match, Updates: $updates) {
        success
      }
    }
  `,
  DELETE_NOTIFICATION: gql`
    mutation Deletenotifications($id: String) {
      deletenotifications(_id: $id) {
        success
      }
    }
  `,
  GET_DESCRIPTION_TYPES: gql`
    query AllinstallationTypess($id: String) {
      allinstallationTypess(_id: $id) {
        installationTypess {
          licenses
          _id
          name
          parentId
          status
        }
      }
    }
  `,
  GET_JOB_ASSIGNMENTS: gql`
    query GetjobAssignments($id: String) {
      getjobAssignments(_id: $id) {
        jobAssignments {
          _id
          assignedBy
          updatedAt
          status
          jobId
          createdAt
          contractorId
        }
      }
    }
  `,
  GET_ALL_JOB_ASSIGNMENTS: gql`
    query AlljobAssignmentss($id: String, $statusNin: [String]) {
      alljobAssignmentss(_id: $id, status_nin: $statusNin) {
        jobAssignmentss {
          _id
          assignedBy
          updatedAt
          jobId
          status
          createdAt
          contractorId
        }
      }
    }
  `,
  CREATE_JOB_ASSIGNMENT: gql`
    mutation CreatejobAssignments($jobAssignments: jobAssignmentsInput) {
      createjobAssignments(jobAssignments: $jobAssignments) {
        success
        jobAssignments {
          _id
          assignedBy
          createdAt
          contractorId
          jobId
          status
          updatedAt
        }
      }
    }
  `,
  UPDATE_JOB_ASSIGNMENT: gql`
    mutation UpdatejobAssignments($id: String, $updates: jobAssignmentsMutationInput) {
      updatejobAssignments(_id: $id, Updates: $updates) {
        success
      }
    }
  `,
  GET_ALL_LICENSES: gql`
    query Alllicensess {
      alllicensess {
        licensess {
          name
          willExpire
          code
          _id
        }
      }
    }
  `,
  CREATE_INSPECTOR_MEDIA: gql`
    mutation CreateinspectorMedia($inspectorMedia: inspectorMediaInput) {
      createinspectorMedia(inspectorMedia: $inspectorMedia) {
        success
        inspectorMedia {
          _id
          mediaIds
        }
      }
    }
  `,
  UPDATE_INSPECTOR_MEDIA: gql`
    mutation UpdateinspectorMedia($id: String, $updates: inspectorMediaMutationInput) {
      updateinspectorMedia(_id: $id, Updates: $updates) {
        success
        inspectorMedia {
          mediaIds
          _id
        }
      }
    }
  `,
  DELETE_INSPECTOR_MEDIA: gql`
    mutation DeleteinspectorMedia($id: String) {
      deleteinspectorMedia(_id: $id) {
        success
      }
    }
  `,
  GET_INSPECTOR_MEDIA: gql`
    query AllinspectorMedias($inspectorId: String, $statusNin: [String]) {
      allinspectorMedias(inspectorId: $inspectorId, status_nin: $statusNin) {
        inspectorMedias {
          expiryDate
          createdAt
          _id
          mediaInfo {
            fileUrl
            fileType
            fileSize
            fileExtension
            fileName
            _id
            key
            version
            createdById
            createdAt
          }
          inspectorId
          addedById
          licenseId
          mediaIds
          status
          updateAt
          inspectorInfo {
            profile {
              externalInspectorId
            }
          }
          simproLicenseAttachmentId
          simproLicenseId
        }
      }
    }
  `,
  GET_ALL_FAQS: gql`
    query Faqss($sort: faqsSort, $visibleTo: String) {
      allfaqss(SORT: $sort, visibleTo: $visibleTo) {
        faqss {
          question
          answer
          visibleTo
        }
      }
    }
  `,
  CREATE_INSPECTOR_RATING: gql`
    mutation CreatereviewAndRatings($reviewAndRatings: reviewAndRatingsInput) {
      createreviewAndRatings(reviewAndRatings: $reviewAndRatings) {
        success
        reviewAndRatings {
          rating
        }
      }
    }
  `,
  UPDATE_INSPECTOR_RATING: gql`
    mutation UpdatereviewAndRatings($id: String, $updates: reviewAndRatingsMutationInput) {
      updatereviewAndRatings(_id: $id, Updates: $updates) {
        success
      }
    }
  `,
  DELETE_INSPECTOR_RATING: gql`
    mutation DeletereviewAndRatings($id: String) {
      deletereviewAndRatings(_id: $id) {
        success
      }
    }
  `,
  GET_SIMPRO_CUSTOM_FIELDS: gql`
    query AllsimproCustomFieldss {
      allsimproCustomFieldss {
        simproCustomFieldss {
          fieldKey
          _id
          simproFieldId
          label
        }
      }
    }
  `,
  CREATE_JOB_COMPLETION_CHECKLIST: gql`
    mutation CreatejobCompletion($jobCompletion: jobCompletionInput) {
      createjobCompletion(jobCompletion: $jobCompletion) {
        jobCompletion {
          jobId
          inspectorId
          simproAttachmentFolderId
          _id
          inspectionCompletedDate
        }
        success
      }
    }
  `,
  CREATE_JOB_COMPLETION_MEDIA: gql`
    mutation CreatejobCompletionMedia($jobCompletionMedia: jobCompletionMediaInput) {
      createjobCompletionMedia(jobCompletionMedia: $jobCompletionMedia) {
        success
        jobCompletionMedia {
          _id
          jobId
        }
      }
    }
  `,
  GET_JOB_COMPLETION_CHECKLIST: gql`
    query GetjobCompletion($id: String) {
      getjobCompletion(_id: $id) {
        jobCompletion {
          _id
          inspectorId
          jobId
          technicalSpecifications {
            fieldKey
            simproCustomFieldId
            value
          }
          simproAttachmentFolderId
          inspectionCompletedDate
        }
      }
    }
  `,
  GET_JOB_COMPLETION_MEDIA: gql`
    query AlljobCompletionMedias($jobId: String) {
      alljobCompletionMedias(jobId: $jobId) {
        jobCompletionMedias {
          _id
          jobId
          jobCompletionId
          docName
          mediaFiles {
            _id
            fileExtension
            fileName
            fileSize
            fileType
            fileUrl
            key
            version
            updatedAt
          }
        }
      }
    }
  `,
  GET_ROOM_ID_FROM_USERS: gql`
    query Getrooms($userIds: [String]) {
      allroomss(userIds: $userIds) {
        roomss {
          _id
          userIds
          status
          messageCount
          isClosed
          createdAt
          updatedAt
          typingUserIds
          userData {
            # Fetch all participants' details
            _id
            profile {
              isOnline
              firstName
              lastName
              name
              profilePictureId # Assuming this links to the media object
            }
            companyData {
              name
            }
          }
        }
      }
    }
  `,
  UPDATE_USER_SUBSCRIPTION: gql`
    subscription UsersupdateId($id: String) {
      usersupdateId(_id: $id) {
        profile {
          isOnline
        }
      }
    }
  `,
  ALL_JOB_SCHEDULES: gql`
    query AlljobScheduless($statusIn: [String], $inspectorId: String, $jobStageIn: [String]) {
      alljobScheduless(status_in: $statusIn, inspectorId: $inspectorId, jobStage_in: $jobStageIn) {
        jobScheduless {
          _id
          externalCompanyId
          externalCostCenterId
          externalInspectorId
          externalJobId
          externalScheduleId
          externalSectionId
          inspectorId
          jobId
          status
          jobStage
          updatedAt
          schedules {
            endDateTime
            endTime
            hours
            scheduleRateDetail {
              name
              scheduleRateId
            }
            startDateTime
            startTime
          }
        }
      }
    }
  `,
  ALL_JOB_SCHEDULES_BY_DATE: gql`
    query AlljobScheduless(
      $statusIn: [String]
      $inspectorId: String
      $schedules: scheduleBlockFilters
      $jobIdIn: [String]
      $jobStageNin: [String]
      $jobStageIn: [String]
    ) {
      alljobScheduless(
        status_in: $statusIn
        inspectorId: $inspectorId
        schedules: $schedules
        jobId_in: $jobIdIn
        jobStage_nin: $jobStageNin
        jobStage_in: $jobStageIn
      ) {
        jobScheduless {
          _id
          externalCompanyId
          externalCostCenterId
          externalInspectorId
          externalJobId
          externalScheduleId
          externalSectionId
          inspectorId
          jobId
          status
          jobStage
          updatedAt
          schedules {
            endDateTime
            endTime
            hours
            scheduleRateDetail {
              name
              scheduleRateId
            }
            startDateTime
            startTime
            startDate
            endDate
          }
          jobScheduleInfo {
            name
            createdAt
            completedAt
            customJobId
            customerId
            dueTime
            dueDate
            dateIssued
            description
            siteAddress {
              address {
                address
                location {
                  coordinates
                  type
                }
                postalCode
                longitude
                latitude
                city
                country
                state
              }
            }
            stage
            contractorJobInfo {
              total {
                ExTax
                IncTax
                ReverseChargeTax
              }
              externalContractorJobId
              jobStatus
            }
          }
        }
        Meta {
          count
        }
      }
    }
  `,
  ALL_EXTERNAL_LOOKUPS: gql`
    query AllexternalLookupss($typeIn: [String]) {
      allexternalLookupss(type_in: $typeIn) {
        externalLookupss {
          type
          name
          externalFieldId
          entity
          _id
        }
      }
    }
  `,
  CUSTOMER_STAFF_DETAILS: gql`
    query Getuser($profile: userProfileFilters) {
      allusers(profile: $profile) {
        users {
          _id
          roles
          companyId
          profile {
            firstName
            lastName
            parentCustomerId
            mobileNumber
            name
            address {
              address
              longitude
              location {
                coordinates
                type
              }
              latitude
            }
            externalUsername
            externalRole
            externalInspectorId
            externalCustomerId
            externalContractId
            externalContactId
          }
          company {
            abn
            name
          }
        }
      }
    }
  `,
  GET_ALL_JOB_COMPLETION_DATA: gql`
    query AlljobCompletions($jobId: String) {
      alljobCompletions(jobId: $jobId) {
        jobCompletions {
          _id
        }
      }
    }
  `,
  GET_ALL_SIMPRO_CUSTOM_FIELDS: gql`
    query AllsimproCustomFieldss($fieldKeyIn: [String]) {
      allsimproCustomFieldss(fieldKey_in: $fieldKeyIn) {
        simproCustomFieldss {
          _id
          fieldKey
          simproFieldId
          label
          collectionName
        }
      }
    }
  `,
};

export default AllGraphqlConstant;
